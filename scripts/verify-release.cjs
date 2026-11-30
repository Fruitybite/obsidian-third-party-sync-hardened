const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const cp = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json')));
assert.equal(manifest.id, 'third-party-sync-hardened');
assert.equal(manifest.version, '26.3.3');
assert.equal(manifest.isDesktopOnly, false);
const expected = fs.readFileSync(path.join(root, 'SHA256SUMS.txt'), 'utf8').trim().split('\n');
for (const line of expected) {
  const [hash, name] = line.split('  ');
  assert.ok(['main.js','manifest.json','styles.css'].includes(name));
  const actual = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, name))).digest('hex');
  assert.equal(actual, hash, `${name} differs from the checked-in release checksums`);
}
const { compile } = require('./build.cjs');
assert.equal(fs.readFileSync(path.join(root,'main.js'),'utf8'), compile(fs.readFileSync(path.join(root,'code/main.readable.js'),'utf8')), 'main.js must be reproducible from the maintained JavaScript source');
for (const name of ['main.js','code/main.readable.js']) cp.execFileSync(process.execPath, ['--check', path.join(root, name)]);
console.log('Release checksums, reproducible JavaScript build, syntax, version and mobile flag verified.');
