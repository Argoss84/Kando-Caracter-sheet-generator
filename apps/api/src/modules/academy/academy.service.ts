import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  canEnroll,
  hoursForNext,
  hoursError,
  lessonError,
  type HourEntry,
  progressionBlock,
  rankFor,
  resolveAward,
  totalArcanes,
  type Award,
  type Discipline,
  type EnrollmentInput,
  type Lesson,
} from '@kandorya/domain';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../../database/database.service';
import { AuditService } from '../audit/audit.service';
import { RulesetService } from '../rules/ruleset.service';

export type ReviewInput = {
  disciplineCode: string;
  decision: string;
  note: string;
  level: number;
  confirmed?: number;
  choices?: string[];
};
export type Actor = { userId: string; roles: string[] };
type Enrollment = EnrollmentInput & { id: string; pendingHours: number };
const fields =
  'd.code, d.label, d.academy_code AS "academyCode", d.source_page AS "sourcePage", d.curriculum';
const privileged = (actor: Actor) =>
  actor.roles.some((r) => ['ORGANIZER', 'SUPER_ADMIN'].includes(r));
const reject = (error: string): never => {
  throw new BadRequestException(error);
};

@Injectable()
export class AcademyService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly rules: RulesetService,
  ) {}

  async listDisciplines() {
    return (
      await this.db.query<Discipline>(`SELECT ${fields} FROM academy.discipline d
     JOIN rules.ruleset r ON r.id=d.ruleset_id AND r.status='ACTIVE' ORDER BY d.source_page,d.code`)
    ).rows;
  }

  private async character(client: PoolClient, actor: Actor, id: string, write: boolean) {
    const ch = (
      await client.query(
        `SELECT account_id,status,ruleset_id FROM game.character WHERE id=$1 ${write ? 'FOR UPDATE' : ''}`,
        [id],
      )
    ).rows[0];
    if (!ch) throw new NotFoundException();
    if (
      ch.account_id !== actor.userId &&
      !privileged(actor) &&
      !actor.roles.some((r) => ['TEACHER', 'MASTER'].includes(r))
    )
      throw new ForbiddenException();
    if (write && ch.status !== 'ACTIVE') reject('ACTIVE_REQUIRED');
    return ch;
  }

  private async enrollments(client: PoolClient, id: string) {
    return (
      await client.query<Enrollment>(
        `SELECT e.id,e.discipline_code AS "disciplineCode", e.rank_code AS "rankCode",
     e.arcane_count AS "arcaneCount",e.pending_hours AS "pendingHours", e.path,
     e.awaiting_review AS "awaitingReview",e.pending_choice AS "pendingChoice",d.label,
     COALESCE((SELECT json_agg(json_build_object('day',h.game_day,'slot',h.slot,'activity',h.activity,
       'hours',h.hours,'mentor',h.note,'level',h.arcane_number) ORDER BY h.validated_at DESC, h.id)
       FROM academy.course_hour h WHERE h.enrollment_id=e.id AND (h.game_day IS NOT NULL OR h.arcane_number IS NOT NULL)),'[]') AS lessons
     FROM academy.enrollment e JOIN game.character c ON c.id=e.character_id
     LEFT JOIN academy.discipline d ON d.code=e.discipline_code AND d.ruleset_id=c.ruleset_id
     WHERE e.character_id=$1 ORDER BY e.created_at`,
        [id],
      )
    ).rows;
  }

  listEnrollments(actor: Actor, id: string) {
    return this.db.transaction(async (client) => {
      await this.character(client, actor, id, false);
      return this.enrollments(client, id);
    });
  }

  // A character lock covers all disciplines, including the first enrollment and the daily quota.
  private change(
    actor: Actor,
    id: string,
    code: string,
    action: string,
    work: (client: PoolClient, list: Enrollment[], d: Discipline) => Promise<unknown>,
  ) {
    if (typeof code !== 'string') reject('UNKNOWN_DISCIPLINE');
    return this.db.transaction(async (client) => {
      const ch = await this.character(client, actor, id, true);
      const d = (
        await client.query<Discipline>(
          `SELECT ${fields} FROM academy.discipline d
       WHERE d.ruleset_id=$1 AND d.code=$2`,
          [ch.ruleset_id, code],
        )
      ).rows[0];
      if (!d || d.curriculum.length !== 5) reject('UNKNOWN_DISCIPLINE');
      const list = await this.enrollments(client, id);
      const grants = (
        await client.query(
          'SELECT source_discipline FROM academy.grant WHERE character_id=$1 AND active AND award IS NOT NULL',
          [id],
        )
      ).rows;
      if (
        action !== 'ACADEMY_RECONCILE' &&
        list.some(
          (e) =>
            e.arcaneCount > 5 ||
            grants.filter((g) => g.source_discipline === e.disciplineCode).length !== e.arcaneCount,
        )
      )
        reject('LEGACY');
      const after = await work(client, list, d);
      await this.audit.record(
        { actorId: actor.userId, entityType: 'character', entityId: id, action, after },
        client,
      );
      await client.query(
        'UPDATE game.character SET updated_at=now(),row_version=row_version+1 WHERE id=$1',
        [id],
      );
      return this.enrollments(client, id);
    });
  }

  enroll(actor: Actor, id: string, code: string, path = 'STANDARD') {
    return this.change(actor, id, code, 'ACADEMY_ENROLL', async (client, list, d) => {
      if (path !== 'STANDARD' && !(path === 'SQUIRE' && d.curriculum[0].squire))
        reject('INVALID_PATH');
      const check = canEnroll(list, code);
      if (!check.ok) reject(check.error!);
      await client.query(
        `INSERT INTO academy.enrollment(character_id,discipline_code,rank_code,path) VALUES ($1,$2,'ENROLLED',$3)`,
        [id, code, path],
      );
      return { disciplineCode: code, path };
    });
  }

  private async award(
    client: PoolClient,
    id: string,
    e: Enrollment,
    d: Discipline,
    choice?: string,
  ) {
    const ruleset = (await client.query('SELECT ruleset_id FROM game.character WHERE id=$1', [id]))
      .rows[0].ruleset_id;
    const catalog = await this.rules.catalogEntries(ruleset, client);
    const owned = (
      await client.query('SELECT entry_code FROM game.character_selection WHERE character_id=$1', [
        id,
      ])
    ).rows.map((r) => r.entry_code);
    const past = (
      await client.query<{ award: Award }>(
        'SELECT award FROM academy.grant WHERE character_id=$1 AND active AND award IS NOT NULL',
        [id],
      )
    ).rows;
    const skills = owned.concat(
      past.flatMap((r) => r.award.gifts || []),
      catalog.filter((r) => owned.includes(r.code)).flatMap((r) => r.grants || []),
    );
    const award = resolveAward(d, e, { archetypeCodes: [], skillCodes: skills }, catalog, choice);
    if (!award) return reject('INVALID_CHOICE');
    await client.query(
      `INSERT INTO academy.grant(character_id,grant_code,source_discipline,award) VALUES ($1,$2,$3,$4)`,
      [id, 'ARCANE_' + d.code + '_' + award.level, d.code, award],
    );
    await client.query(
      `UPDATE academy.enrollment SET arcane_count=$2,rank_code=$3,pending_hours=0,
     pending_choice=NULL,awaiting_review=false WHERE id=$1`,
      [e.id, award.level, rankFor(award.level)],
    );
    return award;
  }

  addHours(actor: Actor, id: string, body: HourEntry | Lesson) {
    return this.change(
      actor,
      id,
      body?.disciplineCode,
      'ACADEMY_HOURS',
      async (client, list, d) => {
        const e = list.find((x) => x.disciplineCode === d.code);
        if (!e) return reject('NOT_ENROLLED');
        const block = progressionBlock(list, e);
        if (block) reject(block);
        if (body.choice != null && typeof body.choice !== 'string') reject('INVALID_CHOICE');
        const required = hoursForNext(totalArcanes(list));
        // Older clients may still submit dated lessons with a daily quota.
        const lesson = 'day' in body ? body : undefined;
        const hours = 'hours' in body ? body.hours : lesson?.slot === 'FULL' ? 2 : 1;
        const error = hoursError(hours, e.pendingHours, required);
        if (error) reject(error);
        if (lesson) {
          if (
            hours !== (lesson.slot === 'FULL' ? 2 : 1) ||
            typeof lesson.day !== 'string' ||
            (lesson.mentor != null &&
              (typeof lesson.mentor !== 'string' || lesson.mentor.length > 120))
          )
            reject('INVALID_LESSON');
          const slots = (
            await client.query(
              `SELECT h.slot FROM academy.course_hour h JOIN academy.enrollment e ON e.id=h.enrollment_id
               WHERE e.character_id=$1 AND h.game_day::text=$2`,
              [id, lesson.day],
            )
          ).rows.map((r) => r.slot);
          const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
          const problem = lessonError(lesson, e.pendingHours, required, slots, today);
          if (problem) reject(problem);
        } else if (!('hours' in body) || 'slot' in body || 'mentor' in body || 'activity' in body) {
          reject('INVALID_LESSON');
        }
        const next = e.pendingHours + hours;
        const completed = next === required;
        const review = completed && e.arcaneCount >= 3;
        if (!completed && body.choice) reject('INVALID_CHOICE');
        await client.query(
          `INSERT INTO academy.course_hour(enrollment_id,hours,validated_by,validated_at,note,game_day,slot,activity,arcane_number)
       VALUES ($1,$2,$3,now(),$4,$5,$6,$7,$8)`,
          [
            e.id,
            hours,
            actor.userId,
            lesson?.mentor?.trim() || null,
            lesson?.day,
            lesson?.slot,
            lesson?.activity,
            e.arcaneCount + 1,
          ],
        );
        if (completed && !review) await this.award(client, id, e, d, body.choice);
        else {
          if (review) {
            const catalog = await this.rules.catalogEntries(
              (await client.query('SELECT ruleset_id FROM game.character WHERE id=$1', [id]))
                .rows[0].ruleset_id,
              client,
            );
            if (!resolveAward(d, e, { skillCodes: [], archetypeCodes: [] }, catalog, body.choice))
              reject('INVALID_CHOICE');
          }
          await client.query(
            'UPDATE academy.enrollment SET pending_hours=$2,awaiting_review=$3,pending_choice=$4 WHERE id=$1',
            [e.id, next, review, body.choice || null],
          );
        }
        return {
          disciplineCode: d.code,
          day: lesson?.day,
          slot: lesson?.slot,
          activity: lesson?.activity,
          choice: body.choice,
          hours,
          review,
        };
      },
    );
  }

  async reviews() {
    return (
      await this.db
        .query(`SELECT c.id,c.name,d.label,e.discipline_code AS "disciplineCode",e.arcane_count AS level,
     e.pending_hours AS hours,e.awaiting_review AS pending,e.pending_choice AS choice,
     e.arcane_count > 5 OR e.arcane_count <> g.confirmed AS legacy
     FROM academy.enrollment e JOIN game.character c ON c.id=e.character_id
     JOIN academy.discipline d ON d.code=e.discipline_code AND d.ruleset_id=c.ruleset_id
     CROSS JOIN LATERAL (SELECT count(*) AS confirmed FROM academy.grant a WHERE a.character_id=c.id
       AND a.source_discipline=d.code AND a.active AND a.award IS NOT NULL) g
     WHERE c.status='ACTIVE' AND (e.awaiting_review OR e.arcane_count>=4 OR e.arcane_count<>g.confirmed)
     ORDER BY e.awaiting_review DESC,c.name`)
    ).rows;
  }

  review(actor: Actor, id: string, body: ReviewInput) {
    if (!privileged(actor)) throw new ForbiddenException();
    return this.change(
      actor,
      id,
      body?.disciplineCode,
      body?.decision === 'RECONCILE' ? 'ACADEMY_RECONCILE' : 'ACADEMY_REVIEW',
      async (client, list, d) => {
        const e = list.find((x) => x.disciplineCode === d.code);
        if (
          !e ||
          e.arcaneCount !== body.level ||
          typeof body.note !== 'string' ||
          !body.note.trim() ||
          body.note.length > 500
        )
          return reject('INVALID_REVIEW');
        if (body.decision === 'RECONCILE') {
          const { confirmed, choices = [] } = body;
          if (
            typeof confirmed !== 'number' ||
            !Number.isInteger(confirmed) ||
            confirmed < 0 ||
            confirmed > Math.min(e.arcaneCount, 5) ||
            !Array.isArray(choices) ||
            choices.length > 5 ||
            choices.some((c) => typeof c !== 'string')
          )
            return reject('INVALID_REVIEW');
          // Only the old anonymous grants can be reconciled, once, from the paper record.
          const existing = await client.query(
            'SELECT award FROM academy.grant WHERE character_id=$1 AND source_discipline=$2 AND active',
            [id, d.code],
          );
          if (!e.arcaneCount || existing.rows.some((r) => r.award !== null))
            reject('INVALID_REVIEW');
          const others = list.filter((r) => r.id !== e.id);
          const ranks = [...others.map((r) => Math.min(5, r.arcaneCount)), confirmed];
          if (
            ranks.reduce((a, b) => a + b, 0) > 11 ||
            ranks.filter((r) => r >= 4).length > (ranks.includes(5) ? 1 : 2)
          )
            reject('INVALID_REVIEW');
          await client.query(
            'UPDATE academy.grant SET active=false,revoked_at=now() WHERE character_id=$1 AND source_discipline=$2 AND active',
            [id, d.code],
          );
          await client.query(
            "UPDATE academy.enrollment SET arcane_count=0,rank_code='ENROLLED' WHERE id=$1",
            [e.id],
          );
          for (let index = 0; index < confirmed; index++) {
            await this.award(
              client,
              id,
              { ...e, arcaneCount: index },
              d,
              choices[index] || undefined,
            );
          }
          return {
            disciplineCode: d.code,
            previous: e.arcaneCount,
            confirmed,
            choices,
            note: body.note,
          };
        }
        if (body.decision === 'APPROVE' && e.awaitingReview && e.arcaneCount >= 3) {
          const block = progressionBlock(list, { ...e, awaitingReview: false });
          if (block) reject(block);
          await this.award(client, id, e, d, e.pendingChoice || undefined);
        } else if (body.decision === 'DEMOTE' && e.arcaneCount >= 4) {
          await client.query(
            `UPDATE academy.grant SET active=false,revoked_at=now() WHERE character_id=$1 AND source_discipline=$2 AND grant_code=$3 AND active`,
            [id, d.code, 'ARCANE_' + d.code + '_' + e.arcaneCount],
          );
          await client.query(
            `UPDATE academy.enrollment SET pending_hours=0,pending_choice=NULL,awaiting_review=false,
         arcane_count=$2,rank_code=$3 WHERE id=$1`,
            [e.id, e.arcaneCount - 1, rankFor(e.arcaneCount - 1)],
          );
        } else reject('INVALID_REVIEW');
        return {
          disciplineCode: d.code,
          level: body.level,
          decision: body.decision,
          note: body.note,
        };
      },
    );
  }

  async revokeOnDeath(actorId: string, characterId: string) {
    await this.db.transaction(async (client) => {
      await client.query(
        'UPDATE academy.grant SET active=false,revoked_at=now() WHERE character_id=$1 AND active',
        [characterId],
      );
      await client.query(
        `UPDATE academy.enrollment SET arcane_count=0,rank_code='ENROLLED',pending_hours=0,
       awaiting_review=false,pending_choice=NULL WHERE character_id=$1`,
        [characterId],
      );
      await this.audit.record(
        {
          actorId,
          action: 'ACADEMY_REVOKE_ON_DEATH',
          entityType: 'character',
          entityId: characterId,
        },
        client,
      );
    });
  }
}
