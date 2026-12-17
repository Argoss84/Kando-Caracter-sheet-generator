import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { fairCountsSchema } from '@kandorya/validation-schemas';
import { JwtAuthGuard } from '../iam/auth/jwt-auth.guard';
import { Roles } from '../iam/auth/roles.decorator';
import { RolesGuard } from '../iam/auth/roles.guard';
import { PeService } from './pe.service';

@Controller('pe')
@UseGuards(JwtAuthGuard)
export class PeController {
  constructor(private readonly pe: PeService) {}

  @Get('journal')
  journal(@Req() req: { user: { userId: string } }) {
    return this.pe.journal(req.user.userId);
  }

  @Get('fairs')
  fairs(@Req() req: { user: { userId: string } }) {
    return this.pe.fairs(req.user.userId);
  }

  @Put('fairs')
  declare(@Req() req: { user: { userId: string } }, @Body() body: unknown) {
    const counts = fairCountsSchema.safeParse(body);
    if (!counts.success) throw new BadRequestException('INVALID_FAIR_COUNTS');
    return this.pe.declareFairs(req.user.userId, counts.data);
  }

  @Post('journal')
  @UseGuards(RolesGuard)
  @Roles('ORGANIZER', 'SUPER_ADMIN', 'RULE_ADMIN')
  post(
    @Req() req: { user: { userId: string; roles: string[] } },
    @Body()
    body: {
      accountId?: string;
      deltaPe: number;
      reasonCode: string;
      characterId?: string;
      note?: string;
    },
  ) {
    const target = body.accountId ?? req.user.userId;
    return this.pe.mutate(req.user.userId, target, body, req.user.roles);
  }
}
