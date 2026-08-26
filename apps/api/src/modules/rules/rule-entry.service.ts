import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class RuleEntryService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  private async assertDraft(rulesetId: string) {
    const rs = await this.db.query<{ status: string }>(
      `SELECT status FROM rules.ruleset WHERE id = $1`,
      [rulesetId],
    );
    if (!rs.rows[0]) throw new NotFoundException('Ruleset not found');
    if (rs.rows[0].status !== 'DRAFT') {
      throw new BadRequestException('Only DRAFT rulesets can be edited');
    }
  }

  async list(rulesetId: string) {
    const result = await this.db.query(
      `SELECT e.id, e.entry_type AS "entryType", e.code, e.category, e.base_cost_pe AS "baseCostPe",
              e.opens_categories AS "opensCategories", e.is_active AS "isActive",
              t.label, t.description
       FROM rules.rule_entry e
       LEFT JOIN i18n.catalog_translation t ON t.rule_entry_id = e.id AND t.locale = 'fr'
       WHERE e.ruleset_id = $1
       ORDER BY e.entry_type, e.code`,
      [rulesetId],
    );
    return result.rows.map((r) => ({ ...r, baseCostPe: Number(r.baseCostPe) }));
  }

  async create(
    actorId: string,
    rulesetId: string,
    body: {
      entryType: string;
      code: string;
      category?: string;
      baseCostPe: number;
      opensCategories?: string[];
      label: string;
      description?: string;
    },
  ) {
    await this.assertDraft(rulesetId);
    const inserted = await this.db.query<{ id: string }>(
      `INSERT INTO rules.rule_entry (ruleset_id, entry_type, code, category, base_cost_pe, opens_categories)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [
        rulesetId,
        body.entryType,
        body.code,
        body.category ?? null,
        body.baseCostPe,
        body.opensCategories ?? [],
      ],
    );
    await this.db.query(
      `INSERT INTO i18n.catalog_translation (locale, rule_entry_id, label, description)
       VALUES ('fr', $1, $2, $3)`,
      [inserted.rows[0].id, body.label, body.description ?? null],
    );
    await this.audit.record({
      actorId,
      action: 'RULE_ENTRY_CREATE',
      entityType: 'rule_entry',
      entityId: inserted.rows[0].id,
      after: body,
    });
    return { id: inserted.rows[0].id, ...body };
  }

  async update(
    actorId: string,
    entryId: string,
    body: Partial<{
      category: string;
      baseCostPe: number;
      opensCategories: string[];
      isActive: boolean;
      label: string;
      description: string;
    }>,
  ) {
    const entry = await this.db.query<{ ruleset_id: string }>(
      `SELECT ruleset_id FROM rules.rule_entry WHERE id = $1`,
      [entryId],
    );
    if (!entry.rows[0]) throw new NotFoundException();
    await this.assertDraft(entry.rows[0].ruleset_id);

    if (body.baseCostPe !== undefined || body.category !== undefined || body.opensCategories || body.isActive !== undefined) {
      await this.db.query(
        `UPDATE rules.rule_entry SET
           category = COALESCE($2, category),
           base_cost_pe = COALESCE($3, base_cost_pe),
           opens_categories = COALESCE($4, opens_categories),
           is_active = COALESCE($5, is_active)
         WHERE id = $1`,
        [
          entryId,
          body.category ?? null,
          body.baseCostPe ?? null,
          body.opensCategories ?? null,
          body.isActive ?? null,
        ],
      );
    }
    if (body.label !== undefined || body.description !== undefined) {
      await this.db.query(
        `INSERT INTO i18n.catalog_translation (locale, rule_entry_id, label, description)
         VALUES ('fr', $1, COALESCE($2, ''), $3)
         ON CONFLICT (locale, rule_entry_id) DO UPDATE
           SET label = COALESCE($2, i18n.catalog_translation.label),
               description = COALESCE($3, i18n.catalog_translation.description)`,
        [entryId, body.label ?? null, body.description ?? null],
      );
    }
    await this.audit.record({
      actorId,
      action: 'RULE_ENTRY_UPDATE',
      entityType: 'rule_entry',
      entityId: entryId,
      after: body,
    });
    return { id: entryId, ...body };
  }
}
