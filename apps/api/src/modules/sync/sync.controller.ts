import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../iam/auth/jwt-auth.guard';
import { SyncService } from './sync.service';

@Controller('sync')
@UseGuards(JwtAuthGuard)
export class SyncController {
  constructor(private readonly sync: SyncService) {}

  @Post('push')
  push(
    @Req() req: { user: { userId: string } },
    @Body()
    body: {
      mutations: Array<{
        clientMutationId: string;
        entityType: string;
        entityId: string;
        baseVersion: number;
        payload: Record<string, unknown>;
      }>;
    },
  ) {
    return this.sync.push(req.user.userId, body.mutations ?? []);
  }

  @Post('resolve')
  resolve(
    @Req() req: { user: { userId: string } },
    @Body()
    body: {
      entityId: string;
      choice: 'local' | 'server';
      localState: Record<string, unknown>;
      baseServerVersion?: number;
    },
  ) {
    return this.sync.resolve(req.user.userId, body);
  }
}
