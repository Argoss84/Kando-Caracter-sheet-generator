import { Module, forwardRef } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RulesModule } from '../rules/rules.module';
import { AuditModule } from '../audit/audit.module';
import { AcademyModule } from '../academy/academy.module';
import { CharacterController } from './character.controller';
import { CharacterService } from './character.service';
import { CharacterReviewService } from './character-review.service';
import { PeController } from './pe.controller';
import { PeService } from './pe.service';

@Module({
  imports: [DatabaseModule, RulesModule, AuditModule, forwardRef(() => AcademyModule)],
  controllers: [CharacterController, PeController],
  providers: [CharacterService, CharacterReviewService, PeService],
  exports: [CharacterService, PeService],
})
export class GameModule {}
