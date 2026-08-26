import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { applyPeDelta } from '@kandorya/domain';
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
              character_id AS "characterId", created_at AS "createdAt"
       FROM game.pe_journal_entry
       WHERE account_id = $1
       ORDER BY created_at DESC
       LIMIT 100`,
      [accountId],
    );
    return result.rows.map((r) => ({ ...r, deltaPe: Number(r.deltaPe) }));
  }

  async mutate(
    actorId: string,
    targetAccountId: string,
    body: { deltaPe: number; reasonCode: string; characterId?: string; note?: string },
    roles: string[],
  ) {
    const canGrant =
      roles.includes('ORGANIZER') ||
      roles.includes('SUPER_ADMIN') ||
      roles.includes('RULE_ADMIN');
    if (body.deltaPe > 0 && !canGrant) throw new ForbiddenException();
    if (body.deltaPe < 0 && actorId !== targetAccountId && !canGrant) {
      throw new ForbiddenException();
    }

    const capRow = await this.db.query<{ max_value: string }>(
      `SELECT c.max_value FROM rules.rule_cap c
       JOIN rules.ruleset r ON r.id = c.ruleset_id
       WHERE r.status = 'ACTIVE' AND c.cap_code = 'PE_ACCOUNT_MAX' LIMIT 1`,
    );
    const maxPe = Number(capRow.rows[0]?.max_value ?? 50);

    const acc = await this.db.query<{ pe_balance: string }>(
      `SELECT pe_balance FROM iam.account WHERE id = $1`,
      [targetAccountId],
    );
    const balance = Number(acc.rows[0].pe_balance);
    const applied = applyPeDelta(balance, body.deltaPe, { maxPe });
    if (!applied.ok) throw new BadRequestException(applied.error);

    await this.db.query(`UPDATE iam.account SET pe_balance = $2, updated_at = now() WHERE id = $1`, [
      targetAccountId,
      applied.next,
    ]);
    const entry = await this.db.query(
      `INSERT INTO game.pe_journal_entry (account_id, character_id, delta_pe, reason_code, created_by)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id, delta_pe AS "deltaPe", reason_code AS "reasonCode", created_at AS "createdAt"`,
      [targetAccountId, body.characterId ?? null, body.deltaPe, body.reasonCode, actorId],
    );
    await this.audit.record({
      actorId,
      action: 'PE_MUTATION',
      entityType: 'account',
      entityId: targetAccountId,
      before: { peBalance: balance },
      after: { peBalance: applied.next, ...body },
    });
    return { ...entry.rows[0], deltaPe: Number(entry.rows[0].deltaPe), peBalance: applied.next };
  }
}
