import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { canEnroll, canAddArcane } from '@kandorya/domain';
import { DatabaseService } from '../../database/database.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class AcademyService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  async listEnrollments(characterId: string) {
    const result = await this.db.query(
      `SELECT id, discipline_code AS "disciplineCode", rank_code AS "rankCode",
              arcane_count AS "arcaneCount"
       FROM academy.enrollment WHERE character_id = $1`,
      [characterId],
    );
    return result.rows;
  }

  async enroll(actorId: string, characterId: string, disciplineCode: string) {
    const existing = await this.listEnrollments(characterId);
    const check = canEnroll(
      existing.map((e) => ({
        disciplineCode: e.disciplineCode as string,
        rankCode: e.rankCode as string,
        arcaneCount: Number(e.arcaneCount),
      })),
      disciplineCode,
    );
    if (!check.ok) throw new BadRequestException(check.error);

    const disc = await this.db.query(
      `SELECT 1 FROM academy.discipline d
       JOIN rules.ruleset r ON r.id = d.ruleset_id AND r.status = 'ACTIVE'
       WHERE d.code = $1`,
      [disciplineCode],
    );
    if (!disc.rowCount) throw new BadRequestException('UNKNOWN_DISCIPLINE');

    const created = await this.db.query(
      `INSERT INTO academy.enrollment (character_id, discipline_code, rank_code, arcane_count)
       VALUES ($1,$2,'NOVICE',0)
       RETURNING id, discipline_code AS "disciplineCode", rank_code AS "rankCode", arcane_count AS "arcaneCount"`,
      [characterId, disciplineCode],
    );
    await this.audit.record({
      actorId,
      action: 'ACADEMY_ENROLL',
      entityType: 'character',
      entityId: characterId,
      after: { disciplineCode },
    });
    return created.rows[0];
  }

  async addHours(
    actorId: string,
    characterId: string,
    body: { disciplineCode: string; hours: number; note?: string },
  ) {
    const enr = await this.db.query<{ id: string; arcane_count: number }>(
      `SELECT id, arcane_count FROM academy.enrollment
       WHERE character_id = $1 AND discipline_code = $2`,
      [characterId, body.disciplineCode],
    );
    if (!enr.rows[0]) throw new NotFoundException('Enrollment not found');

    await this.db.query(
      `INSERT INTO academy.course_hour (enrollment_id, hours, validated_by, validated_at, note)
       VALUES ($1,$2,$3,now(),$4)`,
      [enr.rows[0].id, body.hours, actorId, body.note ?? null],
    );

    const totalArcanes = await this.db.query<{ sum: string }>(
      `SELECT COALESCE(SUM(arcane_count),0) AS sum FROM academy.enrollment WHERE character_id = $1`,
      [characterId],
    );
    const nextCount = Number(enr.rows[0].arcane_count) + (body.hours >= 1 ? 1 : 0);
    const check = canAddArcane(Number(totalArcanes.rows[0].sum) - Number(enr.rows[0].arcane_count) + nextCount);
    if (!check.ok) throw new BadRequestException(check.error);

    if (body.hours >= 1) {
      await this.db.query(`UPDATE academy.enrollment SET arcane_count = $2 WHERE id = $1`, [
        enr.rows[0].id,
        nextCount,
      ]);
      await this.db.query(
        `INSERT INTO academy.grant (character_id, grant_code, source_discipline)
         VALUES ($1,$2,$3)`,
        [characterId, `ARCANE_${body.disciplineCode}_${nextCount}`, body.disciplineCode],
      );
    }
    await this.audit.record({
      actorId,
      action: 'ACADEMY_HOURS',
      entityType: 'character',
      entityId: characterId,
      after: body,
    });
    return this.listEnrollments(characterId);
  }

  async revokeOnDeath(actorId: string, characterId: string) {
    await this.db.query(
      `UPDATE academy.grant SET active = false, revoked_at = now()
       WHERE character_id = $1 AND active = true`,
      [characterId],
    );
    await this.db.query(
      `UPDATE academy.enrollment SET arcane_count = 0 WHERE character_id = $1`,
      [characterId],
    );
    await this.audit.record({
      actorId,
      action: 'ACADEMY_REVOKE_ON_DEATH',
      entityType: 'character',
      entityId: characterId,
    });
  }

  async listDisciplines() {
    const result = await this.db.query(
      `SELECT d.code, d.academy_code AS "academyCode"
       FROM academy.discipline d
       JOIN rules.ruleset r ON r.id = d.ruleset_id AND r.status = 'ACTIVE'
       ORDER BY d.academy_code, d.code`,
    );
    return result.rows;
  }
}
