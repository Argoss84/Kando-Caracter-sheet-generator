import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { JwtAuthGuard } from '../iam/auth/jwt-auth.guard';
import { Roles } from '../iam/auth/roles.decorator';
import { RolesGuard } from '../iam/auth/roles.guard';

@Controller('audit')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  @Roles('ORGANIZER', 'SUPER_ADMIN', 'RULE_ADMIN')
  async list(
    @Query('entityType') entityType?: string,
    @Query('entityId') entityId?: string,
  ) {
    const result = await this.db.query(
      `SELECT id, actor_id AS "actorId", action, entity_type AS "entityType",
              entity_id AS "entityId", before, after, at
       FROM audit.event
       WHERE ($1::text IS NULL OR entity_type = $1)
         AND ($2::uuid IS NULL OR entity_id = $2::uuid)
       ORDER BY at DESC
       LIMIT 200`,
      [entityType ?? null, entityId ?? null],
    );
    return result.rows;
  }
}
