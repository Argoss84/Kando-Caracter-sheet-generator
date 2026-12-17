import { Injectable, NotFoundException } from '@nestjs/common';
import {
  computeStats,
  validateSheet,
  type RuleCatalogEntry,
  type PurchaseRequirements,
  type UseRequirement,
} from '@kandorya/domain';
import { DatabaseService } from '../../database/database.service';

function mapEntry(row: {
  entry_type: string;
  code: string;
  category: string | null;
  base_cost_pe: string;
  opens_categories: string[];
  params: Record<string, unknown> | null;
  label?: string | null;
  description?: string | null;
}): RuleCatalogEntry {
  const params = row.params || {};
  return {
    entryType: row.entry_type,
    code: row.code,
    label: row.label ?? row.code,
    description: row.description ?? undefined,
    baseCostPe: Number(row.base_cost_pe),
    category: row.category ?? undefined,
    opensCategories: row.opens_categories ?? [],
    grants: Array.isArray(params.grants) ? (params.grants as string[]) : undefined,
    purchaseRequirements: params.purchaseRequirements as PurchaseRequirements | undefined,
    useRequirements: params.useRequirements as UseRequirement[] | undefined,
  };
}

@Injectable()
export class RulesetService {
  constructor(private readonly db: DatabaseService) {}

  async getActive(locale = 'fr') {
    const rs = await this.db.query<{
      id: string;
      code: string;
      version_label: string;
      status: string;
    }>(`SELECT id, code, version_label, status FROM rules.ruleset WHERE status = 'ACTIVE' LIMIT 1`);
    if (!rs.rows[0]) throw new NotFoundException('No active ruleset');
    const entries = await this.db.query<{
      entry_type: string;
      code: string;
      category: string | null;
      base_cost_pe: string;
      opens_categories: string[];
      params: Record<string, unknown>;
      label: string | null;
      description: string | null;
    }>(
      `SELECT e.entry_type, e.code, e.category, e.base_cost_pe, e.opens_categories, e.params,
              COALESCE(t.label, tf.label, e.code) AS label,
              COALESCE(t.description, tf.description) AS description
       FROM rules.rule_entry e
       LEFT JOIN i18n.catalog_translation t
         ON t.rule_entry_id = e.id AND t.locale = $2
       LEFT JOIN i18n.catalog_translation tf
         ON tf.rule_entry_id = e.id AND tf.locale = 'fr'
       WHERE e.ruleset_id = $1 AND e.is_active = true
       ORDER BY e.entry_type, e.code`,
      [rs.rows[0].id, locale],
    );
    return {
      ruleset: {
        id: rs.rows[0].id,
        code: rs.rows[0].code,
        versionLabel: rs.rows[0].version_label,
        status: rs.rows[0].status,
      },
      entries: entries.rows.map(mapEntry),
    };
  }

  async catalogEntries(
    rulesetId: string,
    db: Pick<DatabaseService, 'query'> = this.db,
  ): Promise<RuleCatalogEntry[]> {
    const entries = await db.query<{
      entry_type: string;
      code: string;
      category: string | null;
      base_cost_pe: string;
      opens_categories: string[];
      params: Record<string, unknown>;
    }>(
      `SELECT e.entry_type, e.code, e.category, e.base_cost_pe, e.opens_categories, e.params,
              t.label, t.description
       FROM rules.rule_entry e
       LEFT JOIN i18n.catalog_translation t ON t.rule_entry_id = e.id AND t.locale = 'fr'
       WHERE e.ruleset_id = $1 AND e.is_active = true`,
      [rulesetId],
    );
    return entries.rows.map(mapEntry);
  }
}

export { validateSheet, computeStats };
