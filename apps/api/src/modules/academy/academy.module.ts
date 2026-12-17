import { RulesModule } from '../rules/rules.module';
import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuditModule } from '../audit/audit.module';
import { AcademyController } from './academy.controller';
import { AcademyService } from './academy.service';
import { AcademyRevokeService } from './academy-revoke.service';

@Module({
  imports: [DatabaseModule, AuditModule, RulesModule],
  controllers: [AcademyController],
  providers: [AcademyService, AcademyRevokeService],
  exports: [AcademyService, AcademyRevokeService],
})
export class AcademyModule {}
