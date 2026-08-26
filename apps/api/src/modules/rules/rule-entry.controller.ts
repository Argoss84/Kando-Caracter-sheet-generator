import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../iam/auth/jwt-auth.guard';
import { Roles } from '../iam/auth/roles.decorator';
import { RolesGuard } from '../iam/auth/roles.guard';
import { RuleEntryService } from './rule-entry.service';

@Controller('rulesets/:rulesetId/entries')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('RULE_ADMIN', 'SUPER_ADMIN')
export class RuleEntryController {
  constructor(private readonly entries: RuleEntryService) {}

  @Get()
  list(@Param('rulesetId') rulesetId: string) {
    return this.entries.list(rulesetId);
  }

  @Post()
  create(
    @Req() req: { user: { userId: string } },
    @Param('rulesetId') rulesetId: string,
    @Body() body: {
      entryType: string;
      code: string;
      category?: string;
      baseCostPe: number;
      opensCategories?: string[];
      label: string;
      description?: string;
    },
  ) {
    return this.entries.create(req.user.userId, rulesetId, body);
  }
}

@Controller('rule-entries')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('RULE_ADMIN', 'SUPER_ADMIN')
export class RuleEntryUpdateController {
  constructor(private readonly entries: RuleEntryService) {}

  @Patch(':id')
  update(
    @Req() req: { user: { userId: string } },
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.entries.update(req.user.userId, id, body as never);
  }
}
