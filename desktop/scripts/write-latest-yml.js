// Writes electron-updater's latest.yml for the (possibly signed) installer, so its sha512 matches the published file.
// Usage: node scripts/write-latest-yml.js <installer.exe> <version> <outDir>
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const [file, version, outDir] = process.argv.slice(2);
if (!file || !version || !outDir) throw new Error('usage: write-latest-yml.js <installer.exe> <version> <outDir>');
const buf = fs.readFileSync(file);
const sha512 = crypto.createHash('sha512').update(buf).digest('base64');
const name = path.basename(file);
const yml = [
  `version: ${version}`,
  'files:',
  `  - url: ${name}`,
  `    sha512: ${sha512}`,
  `    size: ${buf.length}`,
  `path: ${name}`,
  `sha512: ${sha512}`,
  `releaseDate: '${new Date().toISOString()}'`,
  '',
].join('\n');
fs.writeFileSync(path.join(outDir, 'latest.yml'), yml);
console.log(yml);
