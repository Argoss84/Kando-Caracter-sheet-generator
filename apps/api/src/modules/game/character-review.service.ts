import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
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
    @Inject(forwardRef(() => AcademyRevokeService))
    private readonly academyRevoke: AcademyRevokeService,
  ) {}

  async submit(accountId: string, id: string) {
    const detail = await this.characters.getDetail(accountId, id);
    if (detail.status !== 'DRAFT') throw new BadRequestException('Only DRAFT can be submitted');
    if (!detail.validation.valid) throw new BadRequestException('Sheet invalid against active rules');

    await this.db.query(
      `UPDATE game.character SET
         status = 'SUBMITTED',
         rules_snapshot = $2::jsonb,
         submitted_at = now(),
         updated_at = now(),
         row_version = row_version + 1
       WHERE id = $1 AND account_id = $3`,
      [
        id,
        JSON.stringify({
          rulesetId: detail.rulesetId,
          selections: detail.selections,
          validation: detail.validation,
          computedStats: detail.computedStats,
        }),
        accountId,
      ],
    );
    await this.audit.record({
      actorId: accountId,
      action: 'CHARACTER_SUBMIT',
      entityType: 'character',
      entityId: id,
    });
    return this.characters.getDetail(accountId, id);
  }

  async review(
    orgaId: string,
    id: string,
    body: { decision: 'APPROVE' | 'REJECT'; reason?: string },
  ) {
    const ch = await this.db.query<{ account_id: string; status: string }>(
      `SELECT account_id, status FROM game.character WHERE id = $1`,
      [id],
    );
    if (!ch.rows[0]) throw new NotFoundException();
    if (ch.rows[0].status !== 'SUBMITTED') {
      throw new BadRequestException('Only SUBMITTED sheets can be reviewed');
    }

    if (body.decision === 'REJECT') {
      if (!body.reason) throw new BadRequestException('Rejection reason required');
      await this.db.query(
        `UPDATE game.character SET
           status = 'DRAFT',
           rejection_reason = $2,
           reviewed_at = now(),
           reviewed_by = $3,
           updated_at = now(),
           row_version = row_version + 1
         WHERE id = $1`,
        [id, body.reason, orgaId],
      );
    } else {
      await this.db.query(
        `UPDATE game.character SET
           status = 'ACTIVE',
           rejection_reason = NULL,
           reviewed_at = now(),
           reviewed_by = $2,
           updated_at = now(),
           row_version = row_version + 1
         WHERE id = $1`,
        [id, orgaId],
      );
    }
    await this.audit.record({
      actorId: orgaId,
      action: `CHARACTER_${body.decision}`,
      entityType: 'character',
      entityId: id,
      after: body,
    });
    return this.characters.getDetail(ch.rows[0].account_id, id);
  }

  async setLifecycle(
    orgaId: string,
    id: string,
    status: 'WITHDRAWN' | 'DEAD',
  ) {
    const ch = await this.db.query<{ account_id: string; status: string }>(
      `SELECT account_id, status FROM game.character WHERE id = $1`,
      [id],
    );
    if (!ch.rows[0]) throw new NotFoundException();
    if (ch.rows[0].status !== 'ACTIVE') {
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

  async queue() {
    const result = await this.db.query(
      `SELECT c.id, c.name, c.status, c.row_version AS "rowVersion",
              a.email AS "ownerEmail", a.display_name AS "ownerName"
       FROM game.character c
       JOIN iam.account a ON a.id = c.account_id
       WHERE c.status = 'SUBMITTED'
       ORDER BY c.submitted_at NULLS LAST, c.updated_at`,
    );
    return result.rows;
  }
}
