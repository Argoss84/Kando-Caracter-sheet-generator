import { Module } from '@nestjs/common';
import { AuthModule } from './modules/iam/auth/auth.module';
import { AccountModule } from './modules/iam/account/account.module';
import { RulesModule } from './modules/rules/rules.module';
import { GameModule } from './modules/game/game.module';
import { AuditModule } from './modules/audit/audit.module';
import { AcademyModule } from './modules/academy/academy.module';
import { I18nModule } from './modules/i18n/i18n.module';
import { SyncModule } from './modules/sync/sync.module';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    AccountModule,
    RulesModule,
    GameModule,
    AuditModule,
    AcademyModule,
    I18nModule,
    SyncModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
