import { api } from '../api/client';
import {
  cacheCatalog,
  cacheCharacter,
  clearOutboxItem,
  enqueueOutbox,
  listOutbox,
  type OutboxItem,
} from './db';

export async function preloadOffline(characterId: string) {
  const [catalog, detail] = await Promise.all([
    api<{ entries: unknown }>('/rulesets/active'),
    api<Record<string, unknown>>(`/characters/${characterId}`),
  ]);
  await cacheCatalog(catalog.entries);
  await cacheCharacter(detail);
  return detail;
}

export async function queueCharacterPatch(
  entityId: string,
  baseVersion: number,
  payload: Record<string, unknown>,
) {
  // Each patch contains the complete draft. Merge unsynced edits of the same version.
  const previous = (await listOutbox()).find(
    (item) => item.entityId === entityId && item.baseVersion === baseVersion,
  );
  const item: OutboxItem = {
    clientMutationId: previous?.clientMutationId ?? crypto.randomUUID(),
    entityType: 'character',
    entityId,
    baseVersion,
    payload,
  };
  await enqueueOutbox(item);
  return item;
}

export type SyncConflict = {
  clientMutationId: string;
  entityId: string;
  serverVersion: number;
  serverState: unknown;
  localState: unknown;
};

export async function flushOutbox(): Promise<{ accepted: number; conflicts: SyncConflict[] }> {
  const items = await listOutbox();
  if (!items.length) return { accepted: 0, conflicts: [] };
  const res = await api<{
    results: Array<{
      clientMutationId: string;
      status: string;
      conflict?: {
        entityId: string;
        serverVersion: number;
        serverState: unknown;
        localState: unknown;
      };
    }>;
  }>('/sync/push', {
    method: 'POST',
    body: JSON.stringify({ mutations: items }),
  });
  let accepted = 0;
  const conflicts: SyncConflict[] = [];
  for (const r of res.results) {
    if (r.status === 'accepted') {
      accepted += 1;
      await clearOutboxItem(r.clientMutationId);
    } else if (r.status === 'conflict' && r.conflict) {
      conflicts.push({ clientMutationId: r.clientMutationId, ...r.conflict });
    } else {
      await clearOutboxItem(r.clientMutationId);
    }
  }
  return { accepted, conflicts };
}

export async function resolveConflict(
  entityId: string,
  choice: 'local' | 'server',
  localState: Record<string, unknown>,
  clientMutationId: string,
) {
  await api('/sync/resolve', {
    method: 'POST',
    body: JSON.stringify({ entityId, choice, localState }),
  });
  await clearOutboxItem(clientMutationId);
}
