import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../iam/auth/jwt-auth.guard';
import { Roles } from '../iam/auth/roles.decorator';
import { RolesGuard } from '../iam/auth/roles.guard';
import { DatabaseService } from '../../database/database.service';
import { RulesetService } from './ruleset.service';
import { PublishRulesetService } from './publish-ruleset.service';

@Controller('rulesets')
export class RulesetController {
  constructor(
    private readonly rulesets: RulesetService,
    private readonly db: DatabaseService,
    private readonly publish: PublishRulesetService,
  ) {}

  @Get('active')
  @UseGuards(JwtAuthGuard)
  async active(
    @Req() req: { user: { userId: string } },
    @Query('locale') locale?: string,
  ) {
    let loc = locale;
    if (!loc) {
      const pref = await this.db.query<{ preferred_locale: string }>(
        `SELECT preferred_locale FROM iam.account WHERE id = $1`,
        [req.user.userId],
      );
      loc = pref.rows[0]?.preferred_locale ?? 'fr';
    }
    return this.rulesets.getActive(loc);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RULE_ADMIN', 'SUPER_ADMIN', 'ORGANIZER')
  list() {
    return this.publish.list();
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RULE_ADMIN', 'SUPER_ADMIN')
  create(@Req() req: { user: { userId: string } }, @Body() body: { code: string; name: string; versionLabel: string }) {
    return this.publish.createDraft(req.user.userId, body);
  }

  @Post(':id/publish')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RULE_ADMIN', 'SUPER_ADMIN')
  publishRuleset(@Req() req: { user: { userId: string } }, @Param('id') id: string) {
    return this.publish.publish(req.user.userId, id);
  }
}
