import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { HourEntry, Lesson } from '@kandorya/domain';
import { JwtAuthGuard } from '../iam/auth/jwt-auth.guard';
import { Roles } from '../iam/auth/roles.decorator';
import { RolesGuard } from '../iam/auth/roles.guard';
import { AcademyService, type Actor, type ReviewInput } from './academy.service';

@Controller('academy')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AcademyController {
  constructor(private readonly academy: AcademyService) {}

  @Get('disciplines')
  disciplines() {
    return this.academy.listDisciplines();
  }

  @Get('characters/:id/enrollments')
  list(@Req() req: { user: Actor }, @Param('id') id: string) {
    return this.academy.listEnrollments(req.user, id);
  }

  @Post('characters/:id/enrollments')
  enroll(
    @Req() req: { user: Actor },
    @Param('id') id: string,
    @Body() body: { disciplineCode: string; path?: string },
  ) {
    return this.academy.enroll(req.user, id, body?.disciplineCode, body?.path);
  }

  @Post('characters/:id/hours')
  hours(@Req() req: { user: Actor }, @Param('id') id: string, @Body() body: HourEntry | Lesson) {
    return this.academy.addHours(req.user, id, body);
  }

  @Get('reviews')
  @Roles('ORGANIZER')
  reviews() {
    return this.academy.reviews();
  }

  @Post('characters/:id/review')
  @Roles('ORGANIZER')
  review(@Req() req: { user: Actor }, @Param('id') id: string, @Body() body: ReviewInput) {
    return this.academy.review(req.user, id, body);
  }
}
