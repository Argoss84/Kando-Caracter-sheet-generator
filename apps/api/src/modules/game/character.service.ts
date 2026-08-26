import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { characterCreateSchema, characterPatchSchema } from '@kandorya/validation-schemas';
import {
  computeStats,
  validateSheet,
  evaluateCatalogAvailability,
  type RuleCatalogEntry,
} from '@kandorya/domain';
import { DatabaseService } from '../../database/database.service';
import { RulesetService } from '../rules/ruleset.service';
import { AuditService } from '../audit/audit.service';

function withGrants(
  selection: {
    raceCode?: string;
    archetypeCodes: string[];
    skillCodes: string[];
    spellCodes: string[];
  },
  catalog: RuleCatalogEntry[],
): {
  raceCode?: string;
  archetypeCodes: string[];
  skillCodes: string[];
  spellCodes: string[];
} {
  const skills = new Set(selection.skillCodes);
  for (const code of selection.archetypeCodes) {
    const arch = catalog.find((e) => e.entryType === 'archetype' && e.code === code);
    for (const g of arch?.grants || []) skills.add(g);
  }
  return { ...selection, skillCodes: Array.from(skills) };
}

@Injectable()
export class CharacterService {
  constructor(
    private readonly db: DatabaseService,
    private readonly rulesets: RulesetService,
    private readonly audit: AuditService,
  ) {}

  async list(accountId: string, status?: string) {
    const result = await this.db.query(
      `SELECT id, name, status, row_version AS "rowVersion"
       FROM game.character
       WHERE account_id = $1 AND ($2::text IS NULL OR status = $2)
       ORDER BY updated_at DESC`,
      [accountId, status ?? null],
    );
    return result.rows;
  }

  async create(accountId: string, body: unknown) {
    const input = characterCreateSchema.parse(body);
    const active = await this.rulesets.getActive('fr');
    const created = await this.db.query<{ id: string }>(
      `INSERT INTO game.character (account_id, name, status, ruleset_id)
       VALUES ($1,$2,'DRAFT',$3) RETURNING id`,
      [accountId, input.name, active.ruleset.id],
    );
    if (input.raceCode) {
      await this.db.query(
        `INSERT INTO game.character_selection (character_id, entry_type, entry_code, cost_paid_pe)
         VALUES ($1,'race',$2,0)`,
        [created.rows[0].id, input.raceCode],
      );
    }
    await this.audit.record({
      actorId: accountId,
      action: 'CHARACTER_CREATE',
      entityType: 'character',
      entityId: created.rows[0].id,
      after: { name: input.name },
    });
    return this.getDetail(accountId, created.rows[0].id);
  }

  async getDetail(accountId: string, id: string) {
    const ch = await this.db.query<{
      id: string;
      account_id: string;
      name: string;
      status: string;
      ruleset_id: string;
      rejection_reason: string | null;
      computed_stats: unknown;
      row_version: number;
    }>(`SELECT * FROM game.character WHERE id = $1`, [id]);
    const row = ch.rows[0];
    if (!row) throw new NotFoundException('Character not found');
    if (row.account_id !== accountId) throw new ForbiddenException();
    const sels = await this.db.query<{ entry_type: string; entry_code: string }>(
      `SELECT entry_type, entry_code FROM game.character_selection WHERE character_id = $1`,
      [id],
    );
    const pe = await this.db.query<{ pe_balance: string }>(
      `SELECT pe_balance FROM iam.account WHERE id = $1`,
      [row.account_id],
    );
    const catalog = await this.rulesets.catalogEntries(row.ruleset_id);
    const selection = withGrants(
      {
        raceCode: sels.rows.find((s) => s.entry_type === 'race')?.entry_code,
        archetypeCodes: sels.rows.filter((s) => s.entry_type === 'archetype').map((s) => s.entry_code),
        skillCodes: sels.rows.filter((s) => s.entry_type === 'skill').map((s) => s.entry_code),
        spellCodes: sels.rows.filter((s) => s.entry_type === 'spell').map((s) => s.entry_code),
      },
      catalog,
    );
    const validation = validateSheet(selection, catalog, Number(pe.rows[0].pe_balance));
    const stats = computeStats(selection, catalog);
    const optionAvailability = evaluateCatalogAvailability(selection, catalog, [
      'skill',
      'spell',
    ]);
    const overrides = catalog.filter(
      (e) =>
        e.entryType === 'power' &&
        (selection.raceCode
          ? catalog.find((r) => r.code === selection.raceCode)?.grants?.includes(e.code)
          : false),
    );
    return {
      id: row.id,
      name: row.name,
      status: row.status,
      rulesetId: row.ruleset_id,
      rejectionReason: row.rejection_reason,
      selections: selection,
      validation,
      computedStats: stats,
      optionAvailability,
      overrideGrants: overrides.map((o) => ({
        code: o.code,
        label: o.label,
        description: o.description,
      })),
      rowVersion: row.row_version,
    };
  }

  async update(accountId: string, id: string, body: unknown, ifMatch?: string) {
    const input = characterPatchSchema.parse(body);
    const detail = await this.getDetail(accountId, id);
    const owner = await this.db.query<{ account_id: string; status: string; row_version: number }>(
      `SELECT account_id, status, row_version FROM game.character WHERE id = $1`,
      [id],
    );
    const row = owner.rows[0];
    if (!row || row.account_id !== accountId) throw new ForbiddenException();
    if (row.status !== 'DRAFT') throw new BadRequestException('Only DRAFT characters can be edited');
    if (ifMatch && Number(ifMatch) !== row.row_version) {
      throw new ConflictException({
        entityId: id,
        serverVersion: row.row_version,
        serverState: detail,
        localState: body,
      });
    }

    if (input.name) {
      await this.db.query(`UPDATE game.character SET name = $2, updated_at = now() WHERE id = $1`, [
        id,
        input.name,
      ]);
    }

    const replaceType = async (type: string, codes: string[]) => {
      await this.db.query(
        `DELETE FROM game.character_selection WHERE character_id = $1 AND entry_type = $2`,
        [id, type],
      );
      for (const code of codes) {
        await this.db.query(
          `INSERT INTO game.character_selection (character_id, entry_type, entry_code, cost_paid_pe)
           VALUES ($1,$2,$3,0)`,
          [id, type, code],
        );
      }
    };

    if (input.raceCode !== undefined) {
      await replaceType('race', input.raceCode ? [input.raceCode] : []);
    }
    if (input.archetypeCodes) await replaceType('archetype', input.archetypeCodes);
    if (input.skillCodes) await replaceType('skill', input.skillCodes);
    if (input.spellCodes) await replaceType('spell', input.spellCodes);

    await this.db.query(
      `UPDATE game.character SET row_version = row_version + 1, updated_at = now() WHERE id = $1`,
      [id],
    );
    const updated = await this.getDetail(accountId, id);
    if (!updated.validation.valid && (input.spellCodes || input.skillCodes)) {
      // Allow save with warnings path: still persist; client shows errors (draft ok)
    }
    await this.db.query(`UPDATE game.character SET computed_stats = $2::jsonb WHERE id = $1`, [
      id,
      JSON.stringify(updated.computedStats),
    ]);
    return updated;
  }
}
