// Passenger startup file. The application directory must be outside the document root.
process.env.NODE_ENV = 'production';
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const root = __dirname;
function secret(file) {
  const target = path.join(root, '.' + file);
  try {
    fs.writeFileSync(target, randomBytes(48).toString('base64url'), { flag: 'wx', mode: 0o600 });
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
  }
  return fs.readFileSync(target, 'utf8').trim();
}
Object.assign(process.env, require('./runtime/settings.json'));
process.env.JWT_ACCESS_SECRET = secret('access-key');
process.env.JWT_REFRESH_SECRET = secret('refresh-key');
const db = process.env.DATABASE_URL;
if (!db) throw Error('DATABASE_URL missing');
require('./runtime/bootstrap.cjs')(db)
  .then(() => {
    require('./runtime/apps/api/dist/main.js');
  })
  .catch((error) => {
    const code = error.code || (/^[A-Z_]+$/.test(error.message) ? error.message : 'START_FAILED');
    console.error('Kandorya initialization failed', code);
    fs.writeFileSync(path.join(root, 'init-status.txt'), String(code), { mode: 0o600 });
    process.exit(1);
  });
