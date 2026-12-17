const fs = require('node:fs');
const { join } = require('node:path');
const dir = join(__dirname, '../.release/stage/runtime');
fs.mkdirSync(dir, { recursive: true });
const dependencies = {};
const lock = require('../package-lock.json').packages;
for (const name of Object.keys(require('../apps/api/package.json').dependencies)) {
  if (name.startsWith('@kandorya/')) continue;
  const entry = lock['apps/api/node_modules/' + name] || lock['node_modules/' + name];
  dependencies[name] = entry.version;
}
fs.writeFileSync(
  join(dir, 'package.json'),
  JSON.stringify({ name: 'genericgn-runtime', private: true, dependencies }, null, 2),
);
