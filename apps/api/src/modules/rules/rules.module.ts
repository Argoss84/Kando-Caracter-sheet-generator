import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuditModule } from '../audit/audit.module';
import { RulesetController } from './ruleset.controller';
import { RulesetService } from './ruleset.service';
import { RuleEntryService } from './rule-entry.service';
import { RuleEntryController, RuleEntryUpdateController } from './rule-entry.controller';
import { PublishRulesetService } from './publish-ruleset.service';

@Module({
  imports: [DatabaseModule, AuditModule],
  controllers: [RulesetController, RuleEntryController, RuleEntryUpdateController],
  providers: [RulesetService, RuleEntryService, PublishRulesetService],
  exports: [RulesetService],
})
export class RulesModule {}
