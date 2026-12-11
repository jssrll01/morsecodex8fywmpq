import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const skip = new Set(['sw.js', '_redirects', '_headers', 'index.html']);

function walk(dir, base = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(dir, d.name), base + d.name + '/') : [base + d.name]
  );
}

const files = walk(dist).filter((f) => !skip.has(f)).map((f) => '/' + f);
const swPath = path.join(dist, 'sw.js');
let sw = fs.readFileSync(swPath, 'utf8');
const version = Date.now().toString(36);
sw = sw.replace('/*__PRECACHE__*/ []', () => JSON.stringify(files)).replace('__VERSION__', () => version);
fs.writeFileSync(swPath, sw);
console.log('Service worker ready: ' + files.length + ' files precached, version ' + version);
