import { Injectable, NotFoundException } from '@nestjs/common';
import { validateSheet } from '@kandorya/domain';
import { DatabaseService } from '../../database/database.service';
import { AuditService } from '../audit/audit.service';
import { RulesetService } from './ruleset.service';

@Injectable()
export class PublishRulesetService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly rulesets: RulesetService,
  ) {}

  async publish(actorId: string, rulesetId: string) {
    const rs = await this.db.query<{ id: string; code: string; version_label: string; status: string }>(
      `SELECT id, code, version_label, status FROM rules.ruleset WHERE id = $1`,
      [rulesetId],
    );
    if (!rs.rows[0]) throw new NotFoundException('Ruleset not found');

    await this.db.query(
      `UPDATE rules.ruleset SET status = 'ARCHIVED' WHERE status = 'ACTIVE' AND id <> $1`,
      [rulesetId],
    );
    await this.db.query(
      `UPDATE rules.ruleset SET status = 'ACTIVE', published_at = now() WHERE id = $1`,
      [rulesetId],
    );

    const drafts = await this.db.query<{ id: string; account_id: string }>(
      `SELECT id, account_id FROM game.character WHERE status = 'DRAFT'`,
    );
    let draftsRebound = 0;
    let draftsNowInvalid = 0;
    const catalog = await this.rulesets.catalogEntries(rulesetId);

    for (const d of drafts.rows) {
      await this.db.query(`UPDATE game.character SET ruleset_id = $2, updated_at = now() WHERE id = $1`, [
        d.id,
        rulesetId,
      ]);
      draftsRebound += 1;
      const sels = await this.db.query<{ entry_type: string; entry_code: string }>(
        `SELECT entry_type, entry_code FROM game.character_selection WHERE character_id = $1`,
        [d.id],
      );
      const selection = {
        raceCode: sels.rows.find((s) => s.entry_type === 'race')?.entry_code,
        archetypeCodes: sels.rows.filter((s) => s.entry_type === 'archetype').map((s) => s.entry_code),
        skillCodes: sels.rows.filter((s) => s.entry_type === 'skill').map((s) => s.entry_code),
      };
      const pe = await this.db.query<{ pe_balance: string }>(
        `SELECT pe_balance FROM iam.account WHERE id = $1`,
        [d.account_id],
      );
      const validation = validateSheet(selection, catalog, Number(pe.rows[0]?.pe_balance ?? 0));
      if (!validation.valid) draftsNowInvalid += 1;
    }

    await this.audit.record({
      actorId,
      action: 'RULESET_PUBLISH',
      entityType: 'ruleset',
      entityId: rulesetId,
      after: { draftsRebound, draftsNowInvalid },
    });

    return {
      ruleset: {
        id: rs.rows[0].id,
        code: rs.rows[0].code,
        versionLabel: rs.rows[0].version_label,
        status: 'ACTIVE',
      },
      draftsRebound,
      draftsNowInvalid,
    };
  }

  async createDraft(
    actorId: string,
    body: { code: string; name: string; versionLabel: string },
  ) {
    const created = await this.db.query<{ id: string }>(
      `INSERT INTO rules.ruleset (code, name, version_label, status)
       VALUES ($1,$2,$3,'DRAFT') RETURNING id`,
      [body.code, body.name, body.versionLabel],
    );
    await this.audit.record({
      actorId,
      action: 'RULESET_CREATE',
      entityType: 'ruleset',
      entityId: created.rows[0].id,
      after: body,
    });
    return {
      id: created.rows[0].id,
      code: body.code,
      versionLabel: body.versionLabel,
      status: 'DRAFT',
    };
  }

  async list() {
    const result = await this.db.query(
      `SELECT id, code, name, version_label AS "versionLabel", status, published_at AS "publishedAt"
       FROM rules.ruleset ORDER BY created_at DESC`,
    );
    return result.rows;
  }
}
