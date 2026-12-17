import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../iam/auth/jwt-auth.guard';
import { Roles } from '../iam/auth/roles.decorator';
import { RolesGuard } from '../iam/auth/roles.guard';
import { CharacterService } from './character.service';
import { CharacterReviewService } from './character-review.service';

@Controller('characters')
@UseGuards(JwtAuthGuard)
export class CharacterController {
  constructor(
    private readonly characters: CharacterService,
    private readonly review: CharacterReviewService,
  ) {}

  @Get('queue/submitted')
  @UseGuards(RolesGuard)
  @Roles('ORGANIZER', 'SUPER_ADMIN')
  queue() {
    return this.review.queue();
  }

  @Get('queue/active')
  @UseGuards(RolesGuard)
  @Roles('ORGANIZER', 'SUPER_ADMIN')
  active() {
    return this.review.queue(true);
  }

  @Get(':id/inspection')
  @UseGuards(RolesGuard)
  @Roles('ORGANIZER', 'SUPER_ADMIN')
  inspect(@Param('id') id: string) {
    return this.review.inspect(id);
  }

  @Get()
  list(@Req() req: { user: { userId: string } }, @Query('status') status?: string) {
    return this.characters.list(req.user.userId, status);
  }

  @Post()
  create(@Req() req: { user: { userId: string } }, @Body() body: unknown) {
    return this.characters.create(req.user.userId, body);
  }

  @Get(':id')
  get(@Req() req: { user: { userId: string } }, @Param('id') id: string) {
    return this.characters.getDetail(req.user.userId, id);
  }

  @Patch(':id')
  patch(
    @Req() req: { user: { userId: string } },
    @Param('id') id: string,
    @Body() body: unknown,
    @Headers('if-match') ifMatch?: string,
  ) {
    return this.characters.update(req.user.userId, id, body, ifMatch);
  }

  @Post(':id/submit')
  submit(@Req() req: { user: { userId: string } }, @Param('id') id: string) {
    return this.review.submit(req.user.userId, id);
  }

  @Post(':id/review')
  @UseGuards(RolesGuard)
  @Roles('ORGANIZER', 'SUPER_ADMIN')
  reviewCharacter(
    @Req() req: { user: { userId: string } },
    @Param('id') id: string,
    @Body()
    body: {
      decision: 'APPROVE' | 'REJECT';
      reason?: string;
      rowVersion?: number;
      confirmAcademies?: boolean;
    },
  ) {
    return this.review.review(req.user.userId, id, body);
  }

  @Post(':id/lifecycle')
  @UseGuards(RolesGuard)
  @Roles('ORGANIZER', 'SUPER_ADMIN')
  lifecycle(
    @Req() req: { user: { userId: string } },
    @Param('id') id: string,
    @Body() body: { status: 'WITHDRAWN' | 'DEAD' },
  ) {
    return this.review.setLifecycle(req.user.userId, id, body.status);
  }
}
