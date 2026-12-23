import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('entry point has unique IDs and all engine DOM references exist', () => {
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const game=readFileSync(new URL('../src/game.mjs',import.meta.url),'utf8');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const [,id] of game.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(id),id);
 assert.ok(html.includes('src/boot.mjs'));
 assert.ok(html.includes('style.css'));
 assert.ok(html.indexOf('type="importmap"')<html.indexOf('type="module"'));
});
test('the Electron packager copies the new web modules and stylesheet',()=>{
 const script=readFileSync(new URL('../desktop/scripts/prepare-game.js',import.meta.url),'utf8');
 assert.ok(script.includes("path.join(root, 'src')"));
 assert.ok(script.includes("path.join(root, 'style.css')"));
 assert.ok(script.includes('<script defer src="./vendor/peerjs.min.js"></script>'));
});
