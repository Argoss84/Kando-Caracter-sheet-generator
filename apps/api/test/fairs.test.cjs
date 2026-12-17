const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

// Use a disposable database with migrations and the active ruleset already loaded.
const url = process.env.KANDORYA_FAIR_TEST_URL;
const target = url && URL.canParse(url) && new URL(url);
const local =
  target &&
  ['postgres:', 'postgresql:'].includes(target.protocol) &&
  ['127.0.0.1', 'localhost'].includes(target.hostname) &&
  target.pathname === '/kandorya_fair_test' &&
  !target.search &&
  !target.hash;

test('fair credits in PostgreSQL', { skip: !local }, async (t) => {
  process.env.DATABASE_URL = url;
  const { DatabaseService } = require('../dist/database/database.service');
  const { AuditService } = require('../dist/modules/audit/audit.service');
  const { RulesetService } = require('../dist/modules/rules/ruleset.service');
  const { CharacterService } = require('../dist/modules/game/character.service');
  const { PeService } = require('../dist/modules/game/pe.service');
  const { PeController } = require('../dist/modules/game/pe.controller');
  const db = new DatabaseService();
  const audit = new AuditService(db);
  const pe = new PeService(db, audit);
  const api = new PeController(pe);
  const characters = new CharacterService(db, new RulesetService(db), audit, pe);
  const ids = [];
  t.after(async () => {
    try {
      await db.transaction(async (client) => {
        await client.query('DELETE FROM audit.event WHERE actor_id = ANY($1::uuid[])', [ids]);
        await client.query('DELETE FROM game.pe_journal_entry WHERE account_id = ANY($1::uuid[])', [
          ids,
        ]);
        await client.query('DELETE FROM game.character WHERE account_id = ANY($1::uuid[])', [ids]);
        await client.query('DELETE FROM iam.account WHERE id = ANY($1::uuid[])', [ids]);
      });
    } finally {
      await db.onModuleDestroy();
    }
  });
  async function account() {
    const id = randomUUID();
    await db.query(
      "INSERT INTO iam.account (id, email, display_name) VALUES ($1, $2, 'Fair test')",
      [id, id + '@example.invalid'],
    );
    ids.push(id);
    return id;
  }
  const fairCounts = { summer: 2, interYears: 1, early2011: 0, early2012: 0, early2013: 0 };
  const player = await account();
  const other = await account();
  const req = { user: { userId: player } };

  await t.test(
    'shares the credit across sheets and serializes simultaneous declarations',
    async () => {
      const first = await characters.create(player, { name: 'First', fairCounts });
      assert.equal(first.peBalance, 15);
      assert.equal((await characters.create(player, { name: 'Second', fairCounts })).peBalance, 15);
      assert.equal((await characters.create(player, { name: 'Third' })).peBalance, 15);
      assert.equal((await api.journal(req)).length, 1);
      const updated = { ...fairCounts, summer: 3 };
      const results = await Promise.all([api.declare(req, updated), api.declare(req, updated)]);
      assert.deepEqual(results.map((r) => r.deltaPe).sort(), [0, 2]);
      assert.equal((await characters.getDetail(player, first.id)).peBalance, 17);
      assert.deepEqual((await api.fairs(req)).counts, updated);
      const entries = await api.journal(req);
      assert.equal(entries.length, 2);
      assert.deepEqual(entries.find((e) => e.deltaPe === 2).fairCounts, {
        ...fairCounts,
        summer: 1,
        interYears: 0,
      });
      assert.equal((await pe.fairs(other)).peBalance, 10);
    },
  );

  await t.test('rejects invalid counts, forged targets and stale declarations', async () => {
    const before = await api.fairs(req);
    for (const bad of [{ summer: 3.5 }, { early2011: 5 }, { accountId: other }, { deltaPe: 20 }]) {
      await assert.rejects(async () => api.declare(req, { ...before.counts, ...bad }), {
        status: 400,
      });
    }
    await assert.rejects(api.declare(req, fairCounts), { status: 409 });
    await assert.rejects(
      characters.create(player, { name: 'Bad', fairCounts: { ...fairCounts, summer: -1 } }),
      { status: 400 },
    );
    assert.deepEqual(await api.fairs(req), before);
    assert.equal((await api.journal(req)).length, 2);
  });

  await t.test('preserves adjustments and audits only the credited PE at the cap', async () => {
    await pe.mutate(other, player, { reasonCode: 'GRANT', deltaPe: 32 }, ['ORGANIZER']);
    const capped = await api.declare(req, { ...fairCounts, summer: 4 });
    assert.equal(capped.deltaPe, 1);
    assert.equal(capped.peBalance, 50);
    const { rows } = await db.query(
      `SELECT before, after FROM audit.event WHERE actor_id=$1 AND entity_id=$1
       AND action='PE_MUTATION' AND after->>'reasonCode'='FAIR_PARTICIPATION'
       AND after->>'peBalance'='50'`,
      [player],
    );
    assert.equal(rows.length, 1);
    assert.equal(rows[0].before.peBalance, 49);
    assert.equal(rows[0].after.deltaPe, 1);
    assert.equal((await api.declare(req, { ...fairCounts, summer: 5 })).deltaPe, 0);
    assert.equal((await api.fairs(req)).counts.summer, 5);
  });

  await t.test('rolls back the sheet, balance, journal and audit on failed creation', async () => {
    const id = await account();
    const failing = new CharacterService(db, new RulesetService(db), audit, pe);
    failing.getDetail = async () => {
      throw new Error('forced failure');
    };
    await assert.rejects(failing.create(id, { name: 'Rollback', fairCounts }), /forced failure/);
    assert.deepEqual(await characters.list(id), []);
    assert.equal((await pe.fairs(id)).peBalance, 10);
    assert.deepEqual(await pe.journal(id), []);
    assert.equal((await db.query('SELECT 1 FROM audit.event WHERE actor_id=$1', [id])).rowCount, 0);
  });
});
