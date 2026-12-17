import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { DatabaseService } from '../../../database/database.service';
import { AuditService } from '../../audit/audit.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

const filter = z.object({
  q: z.string().trim().max(254).default(''),
  page: z.coerce.number().int().min(1).max(100000).default(1),
});
const codes = z
  .array(z.string().min(1).max(80))
  .max(100)
  .refine((rows) => new Set(rows).size === rows.length);
const change = z.object({ expected: codes, roles: codes }).strict();
const pageSize = 30;
const globalRoles = `ARRAY(SELECT ar.role_code FROM iam.account_role ar WHERE ar.account_id=a.id
  AND ar.scope_type='GLOBAL' AND ar.scope_id IS NULL ORDER BY ar.role_code)`;

@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
export class UserRolesController {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  async list(@Query() input: unknown) {
    const params = filter.safeParse(input);
    if (!params.success) throw new BadRequestException('INVALID_SEARCH');
    const { q, page } = params.data;
    const users = await this.db.query(
      `SELECT a.id,a.email,a.display_name AS "displayName",a.status,${globalRoles} AS roles
        FROM iam.account a WHERE a.status<>'DELETED' AND
         (strpos(lower(a.display_name),lower($1))>0 OR strpos(lower(a.email),lower($1))>0)
        ORDER BY lower(a.display_name),a.id LIMIT $2 OFFSET $3`,
      [q, pageSize + 1, (page - 1) * pageSize],
    );
    const roles = await this.db.query('SELECT code,label FROM iam.role ORDER BY code');
    return {
      users: users.rows.slice(0, pageSize),
      hasNext: users.rows.length > pageSize,
      roles: roles.rows,
    };
  }

  @Put(':id/roles')
  async setRoles(
    @Req() req: { user: { userId: string } },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: unknown,
  ) {
    const actorId = req.user.userId;
    const parsed = change.safeParse(input);
    if (!parsed.success || !parsed.data.roles.length)
      throw new BadRequestException('INVALID_ROLES');
    const { expected, roles } = parsed.data;
    return this.db.transaction(async (client) => {
      // Serialize cross-edits, then re-check authority under the lock.
      await client.query('SELECT id FROM iam.account WHERE id IN ($1,$2) ORDER BY id FOR UPDATE', [
        actorId,
        id,
      ]);
      const accounts = await client.query<{ id: string; roles: string[] }>(
        `SELECT a.id,${globalRoles} AS roles FROM iam.account a
        WHERE a.id IN ($1,$2) AND a.status='ACTIVE'`,
        [actorId, id],
      );
      const actor = accounts.rows.find((a) => a.id === actorId);
      if (!actor?.roles.includes('SUPER_ADMIN')) throw new ForbiddenException();
      const target = accounts.rows.find((a) => a.id === id);
      if (!target) throw new NotFoundException();
      if (target.id === actorId) throw new ForbiddenException('OWN_ACCOUNT');
      const before = target.roles;
      if (expected.length !== before.length || expected.some((r) => !before.includes(r)))
        throw new ConflictException('STALE_ROLES');
      const allowed = await client.query('SELECT code FROM iam.role WHERE code=ANY($1::text[])', [
        roles,
      ]);
      if (allowed.rows.length !== roles.length) throw new BadRequestException('INVALID_ROLES');
      const add = roles.filter((r) => !before.includes(r));
      const remove = before.filter((r) => !roles.includes(r));
      if (remove.length)
        await client.query(
          `DELETE FROM iam.account_role WHERE account_id=$1 AND role_code=ANY($2::text[])
        AND scope_type='GLOBAL' AND scope_id IS NULL`,
          [id, remove],
        );
      for (const code of add)
        await client.query(
          'INSERT INTO iam.account_role(account_id,role_code,granted_by) VALUES ($1,$2,$3)',
          [id, code, actorId],
        );
      if (add.length || remove.length)
        await this.audit.record(
          {
            actorId,
            entityType: 'account',
            entityId: id,
            action: 'ACCOUNT_ROLES_CHANGED',
            before: { roles: before },
            after: { roles },
          },
          client,
        );
      return { roles };
    });
  }
}
