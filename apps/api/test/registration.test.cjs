const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes, createHash } = require('node:crypto');
const { invitationGate } = require('../dist/common/invitation');
const { RegistrationService } = require('../dist/modules/iam/auth/registration.service');
const { checkMailConfig } = require('../dist/modules/iam/auth/registration-mail');

const hash = (value) => createHash('sha256').update(value).digest('hex');
test('the site and API require a valid invitation, including after a key rotation', () => {
  const key = randomBytes(32).toString('base64url');
  const origin = 'https://example.org';
  const gate = invitationGate(hash(key), 'signing-key', origin);
  function run(middleware, path, headers = {}) {
    const res = {
      set() {},
      status(code) {
        this.code = code;
        return this;
      },
      end() {},
      json() {},
      cookie(name, value, opts) {
        this.value = name + '=' + value;
        this.opts = opts;
      },
    };
    middleware(
      {
        headers,
        method: path === '/invitation' ? 'POST' : 'GET',
        path,
        accepts() {
          return false;
        },
      },
      res,
      () => {
        res.accepted = true;
      },
    );
    return res;
  }
  assert.equal(run(gate, '/api/v1/health').code, 403);
  assert.equal(run(gate, '/invitation', { authorization: 'Bearer invalid' }).code, 403);
  const auth = { authorization: 'Bearer ' + key, origin };
  assert.equal(run(gate, '/invitation', { ...auth, origin: 'https://example.net' }).code, 403);
  const success = run(gate, '/invitation', auth);
  assert.equal(success.code, 204);
  assert.ok(success.opts.httpOnly && success.opts.secure && !success.value.includes(key));
  const cookie = success.value;
  for (const path of ['/login', '/static/js/main.js', '/api/v1/health']) {
    assert.equal(run(gate, path, { cookie }).accepted, true);
    assert.equal(run(gate, path, { cookie: cookie + 'x' }).code, 403);
    assert.equal(
      run(invitationGate(hash('new'), 'signing-key', origin), path, { cookie }).code,
      403,
    );
  }
});

test('registration stores a digest and sends a code without returning it to the browser', async () => {
  let delivered;
  const queries = [];
  const db = {
    query: async (sql, params) => {
      queries.push({ sql, params });
      return { rows: [{}] };
    },
  };
  const service = new RegistrationService(db, {
    send: async (email, token) => {
      delivered = { email, token };
    },
  });
  assert.deepEqual(await service.request('player@example.org'), { accepted: true });
  assert.match(delivered.token, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(queries[1].params[1], hash(delivered.token));
  assert.ok(!JSON.stringify(queries).includes(delivered.token));
});

test('existing address and resend cooldown do not leak an account or send an extra email', async () => {
  const service = new RegistrationService(
    { query: async () => ({ rows: [] }) },
    { send: () => assert.fail() },
  );
  assert.deepEqual(await service.request('player@example.org'), { accepted: true });
});

test('an expired or used code cannot create an account', async () => {
  const service = new RegistrationService(
    { transaction: (cb) => cb({ query: async () => ({ rows: [] }) }) },
    null,
  );
  await assert.rejects(service.confirm('expired', 'Player', 'unimportant'), /INVALID_CONFIRMATION/);
});

test('production never accepts local file mail delivery', () => {
  const env = process.env;
  try {
    process.env = {
      ...env,
      NODE_ENV: 'production',
      MAIL_TRANSPORT: 'file',
      MAIL_FROM: 'sender@example.org',
    };
    assert.throws(checkMailConfig);
  } finally {
    process.env = env;
  }
});
