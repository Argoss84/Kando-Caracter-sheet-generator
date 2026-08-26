import { Module, forwardRef } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { GameModule } from '../game/game.module';
import { SyncController } from './sync.controller';
import { SyncService } from './sync.service';

@Module({
  imports: [DatabaseModule, forwardRef(() => GameModule)],
  controllers: [SyncController],
  providers: [SyncService],
})
export class SyncModule {}
