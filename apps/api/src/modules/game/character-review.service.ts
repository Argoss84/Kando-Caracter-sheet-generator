import {
  BadRequestException,
  Injectable,
  ConflictException,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { RulesetService } from '../rules/ruleset.service';
import { DatabaseService } from '../../database/database.service';
import { AuditService } from '../audit/audit.service';
import { CharacterService } from './character.service';
import { AcademyRevokeService } from '../academy/academy-revoke.service';

@Injectable()
export class CharacterReviewService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly characters: CharacterService,
    private readonly rulesets: RulesetService,
    @Inject(forwardRef(() => AcademyRevokeService))
    private readonly academyRevoke: AcademyRevokeService,
  ) {}

  async inspect(id: string) {
    const row = (
      await this.db.query<{ account_id: string; ownerName: string; ownerEmail: string }>(
        `SELECT c.account_id,a.display_name AS "ownerName",a.email AS "ownerEmail"
       FROM game.character c JOIN iam.account a ON a.id=c.account_id
       WHERE c.id=$1 AND c.status IN ('SUBMITTED','ACTIVE')`,
        [id],
      )
    ).rows[0];
    if (!row) throw new NotFoundException();
    const detail = await this.characters.getDetail(row.account_id, id);
    if (!['SUBMITTED', 'ACTIVE'].includes(detail.status)) throw new NotFoundException();
    const entries = await this.rulesets.catalogEntries(detail.rulesetId);
    return { detail, entries, ownerName: row.ownerName, ownerEmail: row.ownerEmail };
  }

  async submit(accountId: string, id: string) {
    await this.db.transaction(async (client) => {
      const locked = await client.query(
        'SELECT status FROM game.character WHERE id=$1 AND account_id=$2 FOR UPDATE',
        [id, accountId],
      );
      if (locked.rows[0]?.status !== 'DRAFT')
        throw new BadRequestException('Only DRAFT can be submitted');
      const detail = await this.characters.getDetail(accountId, id, client);
      if (!detail.validation.valid)
        throw new BadRequestException('Sheet invalid against active rules');
      const { rulesetId, selections, validation, computedStats, academyPlan } = detail;
      await client.query(
        `UPDATE game.character SET status='SUBMITTED',rejection_reason=NULL,rules_snapshot=$2::jsonb,
         submitted_at=now(),updated_at=now(),row_version=row_version+1 WHERE id=$1`,
        [id, JSON.stringify({ rulesetId, selections, validation, computedStats, academyPlan })],
      );
      await this.audit.record(
        { actorId: accountId, action: 'CHARACTER_SUBMIT', entityType: 'character', entityId: id },
        client,
      );
    });
    return this.characters.getDetail(accountId, id);
  }

  async review(
    orgaId: string,
    id: string,
    body: {
      decision: 'APPROVE' | 'REJECT';
      reason?: string;
      rowVersion?: number;
      confirmAcademies?: boolean;
    },
  ) {
    if (!['APPROVE', 'REJECT'].includes(body?.decision))
      throw new BadRequestException('Invalid decision');
    const approve = body.decision === 'APPROVE';
    const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
    if (!approve && (!reason || reason.length > 500))
      throw new BadRequestException('Rejection reason required');
    const owner = await this.db.transaction(async (client) => {
      const row = (
        await client.query(
          'SELECT account_id,status,row_version FROM game.character WHERE id=$1 FOR UPDATE',
          [id],
        )
      ).rows[0];
      if (!row) throw new NotFoundException();
      if (
        row.status !== 'SUBMITTED' ||
        (body.rowVersion !== undefined && body.rowVersion !== row.row_version)
      )
        throw new ConflictException('Sheet changed');
      const detail = await this.characters.getDetail(row.account_id, id, client);
      if (approve) {
        if (!detail.validation.valid) throw new BadRequestException('Invalid sheet');
        if (detail.academyPlan.length) {
          if (body.confirmAcademies !== true || body.rowVersion !== row.row_version)
            throw new BadRequestException('Academy confirmation required');
          // Starting history is validated with the sheet. No synthetic lesson records.
          for (const e of detail.proposedEnrollments) {
            await client.query(
              `INSERT INTO academy.enrollment(character_id,discipline_code,rank_code,arcane_count,path,pending_hours)
               VALUES ($1,$2,$3,$4,$5,$6)`,
              [id, e.disciplineCode, e.rankCode, e.arcaneCount, e.path, e.pendingHours ?? 0],
            );
          }
          for (const award of detail.awards) {
            await client.query(
              `INSERT INTO academy.grant(character_id,grant_code,source_discipline,award)
               VALUES ($1,$2,$3,$4::jsonb)`,
              [
                id,
                'ARCANE_' + award.disciplineCode + '_' + award.level,
                award.disciplineCode,
                JSON.stringify(award),
              ],
            );
          }
        }
      }
      await client.query(
        `UPDATE game.character SET status=$2,rejection_reason=$3,reviewed_at=now(),reviewed_by=$4,
         academy_plan=CASE WHEN $5 THEN '[]'::jsonb ELSE academy_plan END,
         updated_at=now(),row_version=row_version+1 WHERE id=$1`,
        [id, approve ? 'ACTIVE' : 'DRAFT', approve ? null : reason, orgaId, approve],
      );
      await this.audit.record(
        {
          actorId: orgaId,
          action: 'CHARACTER_' + body.decision,
          entityType: 'character',
          entityId: id,
          after: {
            decision: body.decision,
            reason: approve ? undefined : reason,
            academyPlan: detail.academyPlan,
          },
        },
        client,
      );
      return row.account_id as string;
    });
    return this.characters.getDetail(owner, id);
  }

  async setLifecycle(orgaId: string, id: string, status: 'WITHDRAWN' | 'DEAD') {
    const ch = await this.db.query<{ account_id: string; status: string }>(
      `SELECT account_id, status FROM game.character WHERE id = $1`,
      [id],
    );
    if (!ch.rows[0]) throw new NotFoundException();
    if (!['WITHDRAWN', 'DEAD'].includes(status) || ch.rows[0].status !== 'ACTIVE') {
      throw new BadRequestException('Only ACTIVE characters can change lifecycle');
    }
    await this.db.query(
      `UPDATE game.character SET status = $2, reviewed_by = $3, reviewed_at = now(),
         updated_at = now(), row_version = row_version + 1 WHERE id = $1`,
      [id, status, orgaId],
    );
    if (status === 'DEAD') {
      await this.academyRevoke.revokeOnDeath(orgaId, id);
    }
    await this.audit.record({
      actorId: orgaId,
      action: `CHARACTER_${status}`,
      entityType: 'character',
      entityId: id,
    });
    return this.characters.getDetail(ch.rows[0].account_id, id);
  }

  async queue(active = false) {
    const result = await this.db.query(
      `SELECT c.id, c.name, c.status, c.row_version AS "rowVersion",
              a.email AS "ownerEmail", a.display_name AS "ownerName"
       FROM game.character c
       JOIN iam.account a ON a.id = c.account_id
       WHERE c.status = $1
       ORDER BY c.submitted_at NULLS LAST, c.updated_at`,
      [active ? 'ACTIVE' : 'SUBMITTED'],
    );
    return result.rows;
  }
}
