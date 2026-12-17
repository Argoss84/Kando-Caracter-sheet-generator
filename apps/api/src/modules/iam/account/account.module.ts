import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../../database/database.module';
import { AccountController } from './account.controller';
import { AuditModule } from '../../audit/audit.module';
import { UserRolesController } from './user-roles.controller';

@Module({
  imports: [DatabaseModule, AuditModule],
  controllers: [AccountController, UserRolesController],
})
export class AccountModule {}
