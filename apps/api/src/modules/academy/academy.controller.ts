import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../iam/auth/jwt-auth.guard';
import { Roles } from '../iam/auth/roles.decorator';
import { RolesGuard } from '../iam/auth/roles.guard';
import { AcademyService } from './academy.service';

@Controller('academy')
@UseGuards(JwtAuthGuard)
export class AcademyController {
  constructor(private readonly academy: AcademyService) {}

  @Get('disciplines')
  disciplines() {
    return this.academy.listDisciplines();
  }

  @Get('characters/:id/enrollments')
  list(@Param('id') id: string) {
    return this.academy.listEnrollments(id);
  }

  @Post('characters/:id/enrollments')
  enroll(
    @Req() req: { user: { userId: string } },
    @Param('id') id: string,
    @Body() body: { disciplineCode: string },
  ) {
    return this.academy.enroll(req.user.userId, id, body.disciplineCode);
  }

  @Post('characters/:id/hours')
  @UseGuards(RolesGuard)
  @Roles('TEACHER', 'MASTER', 'ORGANIZER', 'SUPER_ADMIN', 'PLAYER')
  hours(
    @Req() req: { user: { userId: string } },
    @Param('id') id: string,
    @Body() body: { disciplineCode: string; hours: number; note?: string },
  ) {
    return this.academy.addHours(req.user.userId, id, body);
  }
}
