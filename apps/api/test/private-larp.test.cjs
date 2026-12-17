const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { PrivateLarpProvider } = require('../dist/modules/iam/auth/private-larp.provider');
const { PrivateLarpService } = require('../dist/modules/iam/auth/private-larp.service');

const provider = new PrivateLarpProvider();
const callback = 'http://localhost:3100/auth/private-larp/callback';
const original = process.env;
beforeEach(() => {
  process.env = {
    ...original,
    PRIVATE_LARP_WIX_CLIENT_ID: 'test-client',
    PRIVATE_LARP_REDIRECT_URI: callback,
  };
});
afterEach(() => {
  process.env = original;
});

function stubWix(t, ...responses) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push({ url, headers: init.headers, body: init.body && JSON.parse(init.body) });
    return Response.json(responses.shift());
  });
  return calls;
}

test('disabled without a client or with a non-local HTTP redirect', async (t) => {
  const calls = stubWix(t);
  process.env.PRIVATE_LARP_REDIRECT_URI = 'http://example.org/auth/private-larp/callback';
  assert.equal(provider.origin, null);
  process.env.PRIVATE_LARP_REDIRECT_URI = callback;
  delete process.env.PRIVATE_LARP_WIX_CLIENT_ID;
  await assert.rejects(provider.start(), /PRIVATE_LARP_DISABLED/);
  assert.equal(calls.length, 0);
});

test('each redirect uses PKCE and only trusts the Private Larp site', async (t) => {
  const fullUrl = 'https://www.privatelarp.com/_api/oauth2/authorize';
  const calls = stubWix(
    t,
    { access_token: 'visitor' },
    { redirectSession: { fullUrl } },
    { access_token: 'visitor' },
    { redirectSession: { fullUrl: 'https://www.privatelarp.com.example.org/' } },
  );
  const { verifier, state, url } = await provider.start();
  assert.equal(url, fullUrl);
  const req = calls[1].body.auth.authRequest;
  assert.equal(calls[1].headers.Authorization, 'visitor');
  assert.equal(req.codeChallengeMethod, 'S256');
  assert.equal(req.codeChallenge, createHash('sha256').update(verifier).digest('base64url'));
  assert.equal(req.state, state);
  assert.equal(req.redirectUri, callback);
  assert.equal(req.responseMode, 'fragment');
  assert.ok(!JSON.stringify(req).includes(verifier));
  await assert.rejects(provider.start(), /PRIVATE_LARP_SITE/);
  assert.notEqual(calls[3].body.auth.authRequest.state, state);
});

test('only approved members are identified, by stable ID and without retaining Wix tokens', async (t) => {
  const member = { id: 'm1', status: 'APPROVED', loginEmail: 'contact@example.org' };
  const calls = stubWix(
    t,
    { access_token: 'session', refresh_token: 'unused' },
    { member },
    { access_token: 'session' },
    { member: { ...member, status: 'PENDING' } },
  );
  assert.deepEqual(await provider.member('code', 'verifier'), {
    subject: 'private-larp:m1',
    label: member.loginEmail,
  });
  assert.equal(calls[0].body.codeVerifier, 'verifier');
  assert.equal(calls[1].headers.Authorization, 'session');
  await assert.rejects(provider.member('code', 'verifier'), /PRIVATE_LARP_PENDING/);
});

test('expired or consumed challenges never reach the provider', async (t) => {
  const calls = stubWix(t);
  const service = new PrivateLarpService(
    { query: async () => ({ rows: [] }) },
    null,
    null,
    provider,
  );
  await assert.rejects(
    service.login({ state: 'expired', verifier: 'test', code: 'test' }),
    /PRIVATE_LARP_EXPIRED/,
  );
  assert.equal(calls.length, 0);
});

test('login never auto-links by email or provisions a new account', async () => {
  const queries = [];
  const db = {
    query: async (sql, args) => {
      queries.push({ sql, args });
      return { rows: queries.length === 1 ? [{}] : [] };
    },
  };
  const wix = { member: async () => ({ subject: 'private-larp:m1', label: 'admin@example.org' }) };
  const service = new PrivateLarpService(db, null, null, wix);
  await assert.rejects(
    service.login({ state: 'state', verifier: 'test', code: 'test' }),
    /PRIVATE_LARP_NOT_LINKED/,
  );
  assert.equal(queries.length, 2);
  assert.equal(queries[0].args[1], null);
  assert.deepEqual(queries[1].args, ['private-larp:m1']);
  assert.match(queries[1].sql, /status='ACTIVE' AND external_subject=/);
});
