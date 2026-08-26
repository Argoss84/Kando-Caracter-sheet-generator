import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class I18nService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  async listLocales() {
    const result = await this.db.query(
      `SELECT code, label, enabled, is_default AS "isDefault" FROM i18n.locale ORDER BY code`,
    );
    return result.rows;
  }

  async createLocale(
    actorId: string,
    body: { code: string; label: string; enabled?: boolean },
  ) {
    const created = await this.db.query(
      `INSERT INTO i18n.locale (code, label, enabled, is_default)
       VALUES ($1,$2,COALESCE($3,true), false)
       ON CONFLICT (code) DO UPDATE SET label = EXCLUDED.label, enabled = EXCLUDED.enabled
       RETURNING code, label, enabled, is_default AS "isDefault"`,
      [body.code, body.label, body.enabled ?? true],
    );
    await this.audit.record({
      actorId,
      action: 'LOCALE_UPSERT',
      entityType: 'locale',
      after: body,
    });
    return created.rows[0];
  }

  async importTranslations(
    actorId: string,
    body: {
      locale: string;
      ui?: Record<string, string>;
      catalog?: Array<{ entryType?: string; entryCode: string; label: string; description?: string }>;
    },
  ) {
    const loc = await this.db.query(`SELECT 1 FROM i18n.locale WHERE code = $1`, [body.locale]);
    if (!loc.rowCount) throw new NotFoundException('Locale not found');

    let uiCount = 0;
    let catalogCount = 0;
    if (body.ui) {
      for (const [key, text] of Object.entries(body.ui)) {
        await this.db.query(
          `INSERT INTO i18n.ui_translation (locale, message_key, text)
           VALUES ($1,$2,$3)
           ON CONFLICT (locale, message_key) DO UPDATE SET text = EXCLUDED.text`,
          [body.locale, key, text],
        );
        uiCount += 1;
      }
    }
    if (body.catalog?.length) {
      for (const row of body.catalog) {
        const entry = await this.db.query<{ id: string }>(
          `SELECT e.id FROM rules.rule_entry e
           JOIN rules.ruleset r ON r.id = e.ruleset_id AND r.status = 'ACTIVE'
           WHERE e.code = $1 LIMIT 1`,
          [row.entryCode],
        );
        if (!entry.rows[0]) continue;
        await this.db.query(
          `INSERT INTO i18n.catalog_translation (locale, rule_entry_id, label, description)
           VALUES ($1,$2,$3,$4)
           ON CONFLICT (locale, rule_entry_id) DO UPDATE
             SET label = EXCLUDED.label, description = EXCLUDED.description`,
          [body.locale, entry.rows[0].id, row.label, row.description ?? null],
        );
        catalogCount += 1;
      }
    }
    await this.audit.record({
      actorId,
      action: 'TRANSLATION_IMPORT',
      entityType: 'locale',
      after: { locale: body.locale, uiCount, catalogCount },
    });
    return { uiCount, catalogCount };
  }

  async uiBundle(locale: string) {
    const result = await this.db.query<{ message_key: string; text: string }>(
      `SELECT message_key, text FROM i18n.ui_translation WHERE locale = $1`,
      [locale],
    );
    const fallback = await this.db.query<{ message_key: string; text: string }>(
      `SELECT message_key, text FROM i18n.ui_translation WHERE locale = 'fr'`,
    );
    const map: Record<string, string> = {};
    for (const r of fallback.rows) map[r.message_key] = r.text;
    for (const r of result.rows) map[r.message_key] = r.text;
    return map;
  }
}

export async function resolveLabel(
  db: DatabaseService,
  ruleEntryId: string,
  locale: string,
): Promise<string> {
  const result = await db.query<{ label: string }>(
    `SELECT COALESCE(
       (SELECT label FROM i18n.catalog_translation WHERE rule_entry_id = $1 AND locale = $2),
       (SELECT label FROM i18n.catalog_translation WHERE rule_entry_id = $1 AND locale = 'fr'),
       (SELECT code FROM rules.rule_entry WHERE id = $1)
     ) AS label`,
    [ruleEntryId, locale],
  );
  if (!result.rows[0]) throw new BadRequestException('Entry not found');
  return result.rows[0].label;
}
