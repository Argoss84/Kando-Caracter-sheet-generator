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
  withAcademicGifts,
  evaluateStartingPlan,
  type AcademyProposal,
  type Discipline,
  type Award,
  validateSheet,
  evaluateCatalogAvailability,
  type RuleCatalogEntry,
} from '@kandorya/domain';
import { DatabaseService } from '../../database/database.service';
import { RulesetService } from '../rules/ruleset.service';
import { AuditService } from '../audit/audit.service';
import { PeService } from './pe.service';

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
    private readonly pe: PeService,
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
    const parsed = characterCreateSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException('INVALID_CHARACTER');
    const input = parsed.data;
    const active = await this.rulesets.getActive('fr');
    return this.db.transaction(async (client) => {
      if (input.fairCounts) await this.pe.creditFairs(client, accountId, input.fairCounts);
      const created = await client.query<{ id: string }>(
        `INSERT INTO game.character (account_id, name, status, ruleset_id)
         VALUES ($1,$2,'DRAFT',$3) RETURNING id`,
        [accountId, input.name, active.ruleset.id],
      );
      const id = created.rows[0].id;
      if (input.raceCode) {
        await client.query(
          `INSERT INTO game.character_selection (character_id, entry_type, entry_code, cost_paid_pe)
           VALUES ($1,'race',$2,0)`,
          [id, input.raceCode],
        );
      }
      await this.audit.record({
        actorId: accountId,
        action: 'CHARACTER_CREATE',
        entityType: 'character',
        entityId: id,
        after: { name: input.name },
      }, client);
      return this.getDetail(accountId, id, client);
    });
  }

  async getDetail(accountId: string, id: string, db: Pick<DatabaseService, 'query'> = this.db) {
    const ch = await db.query<{
      id: string;
      account_id: string;
      name: string;
      status: string;
      ruleset_id: string;
      rejection_reason: string | null;
      academy_plan: AcademyProposal[];
      row_version: number;
    }>(`SELECT * FROM game.character WHERE id = $1`, [id]);
    const row = ch.rows[0];
    if (!row) throw new NotFoundException('Character not found');
    if (row.account_id !== accountId) throw new ForbiddenException();
    const sels = await db.query<{ entry_type: string; entry_code: string }>(
      `SELECT entry_type, entry_code FROM game.character_selection WHERE character_id = $1`,
      [id],
    );
    const pe = await db.query<{ pe_balance: string }>(
      `SELECT pe_balance FROM iam.account WHERE id = $1`,
      [row.account_id],
    );
    const catalog = await this.rulesets.catalogEntries(row.ruleset_id, db);
    const awards = (
      await db.query<{ award: Award }>(
        'SELECT award FROM academy.grant WHERE character_id=$1 AND active AND award IS NOT NULL ORDER BY created_at',
        [id],
      )
    ).rows.map((r) => r.award);
    const initial = withGrants(
      {
        raceCode: sels.rows.find((s) => s.entry_type === 'race')?.entry_code,
        archetypeCodes: sels.rows
          .filter((s) => s.entry_type === 'archetype')
          .map((s) => s.entry_code),
        skillCodes: sels.rows.filter((s) => s.entry_type === 'skill').map((s) => s.entry_code),
        spellCodes: sels.rows.filter((s) => s.entry_type === 'spell').map((s) => s.entry_code),
      },
      catalog,
    );
    const plan = row.academy_plan;
    const disciplines = plan.length
      ? (
          await db.query<Discipline>(
            `SELECT code,label,academy_code AS "academyCode",curriculum FROM academy.discipline
           WHERE ruleset_id=$1 AND code=ANY($2::text[])`,
            [row.ruleset_id, plan.map((p) => p.disciplineCode)],
          )
        ).rows
      : [];
    const proposed = evaluateStartingPlan(plan, disciplines, initial, catalog);
    if (!proposed || (plan.length && !['DRAFT', 'SUBMITTED'].includes(row.status))) {
      throw new BadRequestException('INVALID_ACADEMY_PLAN');
    }
    awards.push(...proposed.awards);
    const selection = withAcademicGifts(initial, catalog, awards);
    const validation = validateSheet(selection, catalog, Number(pe.rows[0].pe_balance), awards);
    const stats = computeStats(selection, catalog, awards);
    const optionAvailability = evaluateCatalogAvailability(selection, catalog, ['skill', 'spell']);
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
      peBalance: Number(pe.rows[0].pe_balance),
      academyPlan: plan,
      proposedEnrollments: proposed.enrollments,
      awards,
      purchasedSpellCodes: sels.rows
        .filter((s) => s.entry_type === 'spell')
        .map((s) => s.entry_code),
      // Grants are computed, never turn them into purchases on the next save.
      purchasedSkillCodes: sels.rows
        .filter((s) => s.entry_type === 'skill')
        .map((s) => s.entry_code),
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
    return this.db.transaction(async (client) => {
      const owner = await client.query<{ account_id: string; status: string; row_version: number }>(
        `SELECT account_id, status, row_version FROM game.character WHERE id = $1 FOR UPDATE`,
        [id],
      );
      const row = owner.rows[0];
      if (!row || row.account_id !== accountId) throw new ForbiddenException();
      if (row.status !== 'DRAFT')
        throw new BadRequestException('Only DRAFT characters can be edited');
      if (ifMatch && Number(ifMatch) !== row.row_version) {
        throw new ConflictException({
          entityId: id,
          serverVersion: row.row_version,
          serverState: await this.getDetail(accountId, id, client),
          localState: body,
        });
      }

      if (input.academyPlan !== undefined) {
        await client.query('UPDATE game.character SET academy_plan=$2::jsonb WHERE id=$1', [
          id,
          JSON.stringify(input.academyPlan),
        ]);
      }
      if (input.name) {
        await client.query(
          `UPDATE game.character SET name = $2, updated_at = now() WHERE id = $1`,
          [id, input.name],
        );
      }

      const replaceType = async (type: string, codes: string[]) => {
        await client.query(
          `DELETE FROM game.character_selection WHERE character_id = $1 AND entry_type = $2`,
          [id, type],
        );
        for (const code of codes) {
          await client.query(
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

      await client.query(
        `UPDATE game.character SET row_version = row_version + 1, updated_at = now() WHERE id = $1`,
        [id],
      );
      const updated = await this.getDetail(accountId, id, client);
      await client.query(`UPDATE game.character SET computed_stats = $2::jsonb WHERE id = $1`, [
        id,
        JSON.stringify(updated.computedStats),
      ]);
      return updated;
    });
  }
}
