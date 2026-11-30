require('./verify-release.cjs');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });
for (const file of ['main.js','manifest.json','styles.css','SHA256SUMS.txt']) fs.copyFileSync(path.join(root, file), path.join(dist, file));
console.log('Verified plugin files copied to dist/.');
