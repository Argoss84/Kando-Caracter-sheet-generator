import type { PoolClient } from 'pg';
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class AuditService {
  constructor(private readonly db: DatabaseService) {}

  async record(
    input: {
      actorId?: string;
      action: string;
      entityType: string;
      entityId?: string;
      before?: unknown;
      after?: unknown;
    },
    client?: PoolClient,
  ) {
    const db: Pick<DatabaseService, 'query'> = client ?? this.db;
    await db.query(
      `INSERT INTO audit.event (actor_id, action, entity_type, entity_id, before, after)
       VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb)`,
      [
        input.actorId ?? null,
        input.action,
        input.entityType,
        input.entityId ?? null,
        JSON.stringify(input.before ?? null),
        JSON.stringify(input.after ?? null),
      ],
    );
  }
}
