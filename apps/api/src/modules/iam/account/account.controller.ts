import { Controller, Get, Put, Body, Req, UseGuards } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller()
export class AccountController {
  constructor(private readonly db: DatabaseService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@Req() req: { user: { userId: string; roles: string[] } }) {
    const acc = await this.db.query(
      `SELECT id, email, display_name AS "displayName", preferred_locale AS "preferredLocale",
              pe_balance AS "peBalance",
              COALESCE(external_subject LIKE 'private-larp:%', false) AS "privateLarpLinked"
       FROM iam.account WHERE id = $1`,
      [req.user.userId],
    );

    return {
      ...acc.rows[0],
      peBalance: Number(acc.rows[0].peBalance),
      roles: req.user.roles,
    };
  }

  @Put('me/locale')
  @UseGuards(JwtAuthGuard)
  async setLocale(@Req() req: { user: { userId: string } }, @Body() body: { locale: string }) {
    await this.db.query(
      `UPDATE iam.account SET preferred_locale = $2, updated_at = now() WHERE id = $1`,
      [req.user.userId, body.locale],
    );
    return;
  }
}
