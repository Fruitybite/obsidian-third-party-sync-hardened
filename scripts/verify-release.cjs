const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const cp = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json')));
assert.equal(manifest.id, 'third-party-sync-hardened');
assert.equal(manifest.version, '26.3.2');
assert.equal(manifest.isDesktopOnly, false);
const expected = fs.readFileSync(path.join(root, 'SHA256SUMS.txt'), 'utf8').trim().split('\n');
for (const line of expected) {
  const [hash, name] = line.split('  ');
  assert.ok(['main.js','manifest.json','styles.css'].includes(name));
  const actual = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, name))).digest('hex');
  assert.equal(actual, hash, `${name} differs from the preserved distribution`);
}
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'main.js'))).digest('hex'), '2f1872e40dede2784fd6617785e8d9d9337c8a983a207fde2b6d3bf983e0dab3');
for (const name of ['main.js','code/main.readable.js']) cp.execFileSync(process.execPath, ['--check', path.join(root, name)]);
console.log('Preserved runtime checksums, syntax, version and mobile flag verified.');
