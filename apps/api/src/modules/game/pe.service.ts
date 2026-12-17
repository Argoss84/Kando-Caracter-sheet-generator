import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { PoolClient } from 'pg';
import {
  applyPeDelta,
  fairKeys,
  fairLimits,
  previewFairGain,
  type FairCounts,
  type FairState,
} from '@kandorya/domain';
import { DatabaseService } from '../../database/database.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class PeService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  async journal(accountId: string) {
    const result = await this.db.query(
      `SELECT id, delta_pe AS "deltaPe", reason_code AS "reasonCode",
              character_id AS "characterId", created_at AS "createdAt", fair_counts AS "fairCounts"
       FROM game.pe_journal_entry
       WHERE account_id = $1
       ORDER BY created_at DESC
       LIMIT 100`,
      [accountId],
    );
    return result.rows.map((r) => ({ ...r, deltaPe: Number(r.deltaPe) }));
  }

  private async balance(accountId: string, client?: PoolClient) {
    const db: Pick<DatabaseService, 'query'> = client ?? this.db;
    const result = await db.query<{ balance: string; cap: string | null }>(
      `SELECT a.pe_balance AS balance,
              (SELECT c.max_value FROM rules.rule_cap c
               JOIN rules.ruleset r ON r.id = c.ruleset_id
               WHERE r.status = 'ACTIVE' AND c.cap_code = 'PE_ACCOUNT_MAX' LIMIT 1) AS cap
       FROM iam.account a WHERE a.id = $1 ${client ? 'FOR UPDATE OF a' : ''}`,
      [accountId],
    );
    const row = result.rows[0];
    if (!row) throw new NotFoundException('ACCOUNT_NOT_FOUND');
    return { peBalance: Number(row.balance), maxPe: Number(row.cap ?? 50) };
  }

  async fairs(accountId: string, client?: PoolClient): Promise<FairState> {
    // On writes, take the same account lock as manual adjustments before reading the ledger.
    const balance = await this.balance(accountId, client);
    const db: Pick<DatabaseService, 'query'> = client ?? this.db;
    const entries = await db.query<{ fair_counts: FairCounts }>(
      `SELECT fair_counts FROM game.pe_journal_entry
       WHERE account_id = $1 AND fair_counts IS NOT NULL`,
      [accountId],
    );
    const counts = { summer: 0, interYears: 0, early2011: 0, early2012: 0, early2013: 0 };
    for (const row of entries.rows) {
      for (const key of fairKeys) counts[key] += row.fair_counts[key];
    }
    const year = Number(
      new Intl.DateTimeFormat('fr', {
        year: 'numeric',
        timeZone: 'Europe/Paris',
      }).format(new Date()),
    );
    return { ...balance, counts, limits: fairLimits(year) };
  }

  declareFairs(accountId: string, counts: FairCounts) {
    return this.db.transaction((client) => this.creditFairs(client, accountId, counts));
  }

  async creditFairs(client: PoolClient, accountId: string, counts: FairCounts) {
    const state = await this.fairs(accountId, client);
    if (fairKeys.some((key) => counts[key] < state.counts[key])) {
      throw new ConflictException('FAIR_COUNTS_CHANGED');
    }
    let gain;
    try {
      gain = previewFairGain(state, counts);
    } catch (error) {
      if (error instanceof RangeError) throw new BadRequestException('INVALID_FAIR_COUNTS');
      throw error;
    }
    if (!gain.earnedPe) return { ...state, deltaPe: 0 };

    const added = { ...counts };
    for (const key of fairKeys) added[key] -= state.counts[key];
    await this.record(client, accountId, accountId, state.peBalance, gain.peBalance, {
      reasonCode: 'FAIR_PARTICIPATION',
      deltaPe: gain.deltaPe,
      fairCounts: added,
    });
    return { ...state, counts, peBalance: gain.peBalance, deltaPe: gain.deltaPe };
  }

  async mutate(
    actorId: string,
    targetAccountId: string,
    body: { deltaPe: number; reasonCode: string; characterId?: string; note?: string },
    roles: string[],
  ) {
    const canGrant =
      roles.includes('ORGANIZER') || roles.includes('SUPER_ADMIN') || roles.includes('RULE_ADMIN');
    if (body.deltaPe > 0 && !canGrant) throw new ForbiddenException();
    if (body.deltaPe < 0 && actorId !== targetAccountId && !canGrant) {
      throw new ForbiddenException();
    }

    if (!Number.isFinite(body.deltaPe) || body.reasonCode === 'FAIR_PARTICIPATION') {
      throw new BadRequestException('INVALID_GRANT');
    }
    const { deltaPe, reasonCode, characterId, note } = body;
    return this.db.transaction(async (client) => {
      const { peBalance, maxPe } = await this.balance(targetAccountId, client);
      const applied = applyPeDelta(peBalance, deltaPe, { maxPe });
      if (!applied.ok) throw new BadRequestException(applied.error);
      return this.record(client, actorId, targetAccountId, peBalance, applied.next, {
        deltaPe,
        reasonCode,
        characterId,
        note,
      });
    });
  }

  private async record(
    client: PoolClient,
    actorId: string,
    targetAccountId: string,
    balance: number,
    next: number,
    body: {
      deltaPe: number;
      reasonCode: string;
      characterId?: string;
      note?: string;
      fairCounts?: FairCounts;
    },
  ) {
    await client.query('UPDATE iam.account SET pe_balance = $2, updated_at = now() WHERE id = $1', [
      targetAccountId,
      next,
    ]);
    const entry = await client.query(
      `INSERT INTO game.pe_journal_entry
       (account_id, character_id, delta_pe, reason_code, created_by, fair_counts)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, delta_pe AS "deltaPe", reason_code AS "reasonCode", created_at AS "createdAt"`,
      [
        targetAccountId,
        body.characterId ?? null,
        body.deltaPe,
        body.reasonCode,
        actorId,
        body.fairCounts ?? null,
      ],
    );
    await this.audit.record(
      {
        actorId,
        action: 'PE_MUTATION',
        entityType: 'account',
        entityId: targetAccountId,
        before: { peBalance: balance },
        after: { peBalance: next, ...body },
      },
      client,
    );
    return { ...entry.rows[0], deltaPe: Number(entry.rows[0].deltaPe), peBalance: next };
  }
}
