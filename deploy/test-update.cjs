// Smoke-test the actual Passenger launcher against the disposable CI database.
const { spawn } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const fs = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const { Client } = require('pg');
const { setTimeout: delay } = require('node:timers/promises');
const assert = require('node:assert/strict');

async function check() {
  const url = new URL(process.env.KANDORYA_FAIR_TEST_URL);
  assert.equal(url.hostname, '127.0.0.1');
  assert.equal(url.pathname, '/kandorya_fair_test');
  assert.equal(url.search, '');
  const db = new Client({ connectionString: url.href });
  const dir = fs.mkdtempSync(join(tmpdir(), 'passenger-'));
  let server;
  try {
    await db.connect();
    // The local migration runner does not create Passenger's first-import markers.
    await db.query("INSERT INTO public.schema_migrations(id) VALUES ('genericgn-initialized')");
    await db.query('CREATE TABLE public.genericgn_initial_counts AS SELECT 0 AS accounts');
    const revision = process.env.RELEASE_SHA;
    const release = process.argv[2];
    fs.copyFileSync(join(release, 'app.js'), join(dir, 'app.js'));
    fs.copyFileSync(join(release, 'release.tar.gz'), join(dir, 'release-' + revision + '.tar.gz'));
    fs.mkdirSync(join(dir, 'runtime'));
    fs.writeFileSync(
      join(dir, 'runtime/settings.json'),
      JSON.stringify({
        WEB_ORIGIN: 'https://genericgn.elysium-expertise.com',
        MAIL_TRANSPORT: 'sendmail',
        MAIL_FROM: 'test@example.com',
        INVITATION_TOKEN_SHA256: randomBytes(32).toString('hex'),
      }),
    );
    for (const key of ['.access-key', '.refresh-key']) {
      fs.writeFileSync(join(dir, key), randomBytes(48).toString('hex'));
    }
    server = spawn(process.execPath, ['app.js'], {
      cwd: dir,
      env: { PATH: process.env.PATH, API_HOST: '127.0.0.1', PORT: '3199', DATABASE_URL: url.href },
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    const base = 'http://127.0.0.1:3199';
    for (let i = 0; i < 60 && server.exitCode === null; i++) {
      await delay(500);
      const invite = await fetch(base + '/invitation', { headers: { Accept: 'text/html' } }).catch(
        () => null,
      );
      if (!invite) continue;
      assert.equal(invite.status, 200);
      assert.equal(invite.headers.get('x-genericgn-release'), revision);
      const health = await fetch(base + '/api/v1/health');
      assert.equal(health.status, 403);
      assert.equal((await health.json()).error, 'INVITATION_REQUIRED');
      console.log('Passenger update, revision and invitation gate verified.');
      return;
    }
    throw Error('The packaged application did not start');
  } finally {
    if (server && server.exitCode === null) {
      const stopped = new Promise((resolve) => server.once('exit', resolve));
      server.kill();
      await stopped;
    }
    await db.end();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
check().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
