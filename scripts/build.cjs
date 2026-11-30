// The maintained source is the readable recovered JavaScript bundle. The
// inherited upstream TypeScript does not contain this fork's security fixes.
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const root = path.resolve(__dirname, '..');
function compile(source) {
  return esbuild.transformSync(source, {
    loader: 'js', format: 'cjs', platform: 'browser', target: 'es2018',
    minify: true, legalComments: 'eof', charset: 'utf8',
  }).code;
}
if (require.main === module) {
  const source = fs.readFileSync(path.join(root, 'code/main.readable.js'), 'utf8');
  fs.writeFileSync(path.join(root, 'main.js'), compile(source));
  console.log('Rebuilt main.js from code/main.readable.js.');
}
module.exports = { compile };
