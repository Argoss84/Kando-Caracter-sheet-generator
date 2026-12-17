const fs = require('node:fs');
const { randomBytes, createHash } = require('node:crypto');
const path = require('node:path');
const stage = '.release/stage';
const runtime = stage + '/runtime';
const origin = 'https://genericgn.elysium-expertise.com';
const mail = 'inscriptions@genericgn.elysium-expertise.com';
const copy = (from, to) =>
  fs.cpSync(from, to, {
    recursive: true,
    filter: (f) => !f.endsWith('.map') && !f.endsWith('.tsbuildinfo'),
  });
copy('deploy/app.js', stage + '/app.js');
for (const f of ['bootstrap.cjs', 'reference.cjs']) copy('deploy/' + f, runtime + '/' + f);
copy('database/migrations', runtime + '/migrations');
copy('apps/api/dist', runtime + '/apps/api/dist');
copy('apps/web/build', runtime + '/apps/web/build');
for (const name of ['domain', 'validation-schemas']) {
  const target = runtime + '/node_modules/@kandorya/' + name;
  copy('packages/' + name + '/dist', target + '/dist');
  copy('packages/' + name + '/package.json', target + '/package.json');
}
const tokenFile = '.release/invitation.key';
if (!fs.existsSync(tokenFile))
  fs.writeFileSync(tokenFile, randomBytes(32).toString('base64url'), { flag: 'wx', mode: 0o600 });
const token = fs.readFileSync(tokenFile, 'utf8').trim();
if (!/^[A-Za-z0-9_-]{43}$/.test(token)) throw Error('invalid invitation');
const href = origin + '/invitation#' + token;
fs.writeFileSync(
  '.release/Invitation-GenericGN.html',
  `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Invitation GenericGN</title>
<style>body{background:#35101a;color:#fff4db;max-width:38em;margin:10vh auto;padding:2em;font:20px/1.5 Georgia}a{color:#f3d288}input{width:100%;padding:10px;font-size:16px;box-sizing:border-box}button{padding:10px;margin-top:12px}</style>
<h1>Invitation GenericGN</h1><a href="${href}" rel="noreferrer">Ouvrir Kandorya</a>
<p>Toute personne qui reçoit ce lien peut accéder au site et s’inscrire. Partagez-le uniquement avec vos invités.</p>
<input aria-label="Lien privé" readonly value="${href}" onclick="this.select()">
<button onclick="const field=document.querySelector('input');field.select();navigator.clipboard.writeText(field.value).then(()=>this.textContent='Lien copié').catch(()=>this.textContent='Appuyez sur Ctrl+C')">Copier le lien</button></html>`,
  { mode: 0o600 },
);
fs.writeFileSync(
  runtime + '/settings.json',
  JSON.stringify({
    WEB_ORIGIN: origin,
    MAIL_FROM: mail,
    MAIL_TRANSPORT: 'sendmail',
    INVITATION_TOKEN_SHA256: createHash('sha256').update(token).digest('hex'),
  }),
);
fs.writeFileSync(
  stage + '/package.json',
  JSON.stringify({
    name: 'genericgn',
    version: '1.0.0',
    private: true,
    main: 'app.js',
    scripts: { start: 'node app.js' },
  }),
);
const main = fs.readFileSync(
  path.join(
    runtime,
    'apps/web/build',
    require('../apps/web/build/asset-manifest.json').files['main.js'],
  ),
  'utf8',
);
if (main.includes('127.0.0.1:3101') || main.includes('localhost:3001'))
  throw Error('API must be same-origin');
