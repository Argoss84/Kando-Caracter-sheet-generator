// Build a standalone update without touching a local .release, its invitation or its catalogue.
const fs = require('node:fs');
const { join, resolve, basename } = require('node:path');
const { tmpdir } = require('node:os');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');

const revision = process.env.RELEASE_SHA;
if (!/^[a-f0-9]{40}$/.test(revision) || !process.argv[2]) throw Error('Invalid release arguments');
const output = resolve(process.argv[2]);
const work = fs.mkdtempSync(join(tmpdir(), 'genericgn-'));
const runtime = join(work, 'runtime');
const copy = (from, to = from) =>
  fs.cpSync(from, join(runtime, to), {
    recursive: true,
    filter: (file) =>
      !fs.lstatSync(file).isSymbolicLink() &&
      !/\.(map|tsbuildinfo)$/.test(file) &&
      !/^\.env($|\.)/.test(basename(file)),
  });

try {
  // Resolve only the locked production dependencies, preserving nested workspace versions.
  const lock = require('../package-lock.json');
  fs.copyFileSync('package-lock.json', join(work, 'package-lock.json'));
  for (const [path, entry] of Object.entries(lock.packages)) {
    if (path && !entry.link) continue;
    const dir = join(work, entry.link ? entry.resolved : '');
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(
      join(entry.link ? entry.resolved : '', 'package.json'),
      join(dir, 'package.json'),
    );
  }
  execFileSync(
    'npm',
    [
      'ci',
      '--workspace=@kandorya/api',
      '--omit=dev',
      '--no-bin-links',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
    ],
    { cwd: work, stdio: 'inherit' },
  );
  for (const path of ['node_modules', 'apps/api/node_modules']) {
    if (fs.existsSync(join(work, path))) copy(join(work, path), path);
  }
  for (const name of ['domain', 'validation-schemas']) {
    for (const part of ['dist', 'package.json']) {
      copy('packages/' + name + '/' + part, 'node_modules/@kandorya/' + name + '/' + part);
    }
  }
  copy('deploy/bootstrap.cjs', 'bootstrap.cjs');
  copy('deploy/reference.cjs', 'reference.cjs');
  copy('database/migrations', 'migrations');
  copy('apps/api/dist');
  copy('apps/web/build');
  fs.mkdirSync(output, { recursive: true });
  const archive = join(output, 'release.tar.gz');
  execFileSync('tar', ['-czf', archive, '-C', runtime, '.']);
  const hash = createHash('sha256').update(fs.readFileSync(archive)).digest('hex');
  const loader = fs
    .readFileSync('deploy/update.cjs', 'utf8')
    .replace('__REVISION__', revision)
    .replace('__SHA256__', hash);
  fs.writeFileSync(join(output, 'app.js'), loader);
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
