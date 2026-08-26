import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { CharacterService } from '../game/character.service';

@Injectable()
export class SyncService {
  constructor(
    private readonly db: DatabaseService,
    private readonly characters: CharacterService,
  ) {}

  async push(
    accountId: string,
    mutations: Array<{
      clientMutationId: string;
      entityType: string;
      entityId: string;
      baseVersion: number;
      payload: Record<string, unknown>;
    }>,
  ) {
    const results = [];
    for (const m of mutations) {
      if (m.entityType !== 'character') {
        results.push({ clientMutationId: m.clientMutationId, status: 'rejected' });
        continue;
      }
      const row = await this.db.query<{ account_id: string; row_version: number; status: string }>(
        `SELECT account_id, row_version, status FROM game.character WHERE id = $1`,
        [m.entityId],
      );
      if (!row.rows[0] || row.rows[0].account_id !== accountId) {
        results.push({ clientMutationId: m.clientMutationId, status: 'rejected' });
        continue;
      }
      if (row.rows[0].row_version !== m.baseVersion) {
        const serverState = await this.characters.getDetail(accountId, m.entityId);
        results.push({
          clientMutationId: m.clientMutationId,
          status: 'conflict',
          conflict: {
            entityId: m.entityId,
            serverVersion: row.rows[0].row_version,
            serverState,
            localState: m.payload,
          },
        });
        continue;
      }
      try {
        await this.characters.update(accountId, m.entityId, m.payload, String(m.baseVersion));
        results.push({ clientMutationId: m.clientMutationId, status: 'accepted' });
      } catch (e) {
        if (e instanceof ConflictException) {
          results.push({
            clientMutationId: m.clientMutationId,
            status: 'conflict',
            conflict: (e as ConflictException).getResponse(),
          });
        } else {
          results.push({ clientMutationId: m.clientMutationId, status: 'rejected' });
        }
      }
    }
    return { results };
  }

  async resolve(
    accountId: string,
    body: { entityId: string; choice: 'local' | 'server'; localState: Record<string, unknown>; baseServerVersion?: number },
  ) {
    const row = await this.db.query<{ row_version: number }>(
      `SELECT row_version FROM game.character WHERE id = $1 AND account_id = $2`,
      [body.entityId, accountId],
    );
    if (!row.rows[0]) throw new NotFoundException();
    if (body.choice === 'server') {
      return this.characters.getDetail(accountId, body.entityId);
    }
    // Apply local over current server version (explicit user choice — no silent merge)
    return this.characters.update(
      accountId,
      body.entityId,
      body.localState,
      String(row.rows[0].row_version),
    );
  }
}
