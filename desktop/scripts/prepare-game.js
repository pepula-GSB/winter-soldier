// Copies the web game (../index.html, ../src, ../style.css, ../assets) into desktop/game and points it at a bundled three.js,
// so the desktop app works offline. Run automatically by `npm start` / `npm run dist`.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
const out = path.join(__dirname, '..', 'game');
const three = path.join(__dirname, '..', 'node_modules', 'three');
if (!fs.existsSync(path.join(three, 'build', 'three.module.js'))) throw new Error('three.js not installed – run npm install in desktop/');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// game page with a local import map
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const importmap = '<script type="importmap">{"imports":{"three":"./vendor/three/three.module.js","three/addons/":"./vendor/three/addons/"}}</script>';
const re = /<script type="importmap">[\s\S]*?<\/script>/;
if (!re.test(html)) throw new Error('importmap not found in index.html');
html = html.replace(re, importmap);
// PeerJS (multiplayer) from node_modules instead of the CDN
const peerSrc = '<script defer src="https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js"></script>';
if (!html.includes(peerSrc)) throw new Error('peerjs script tag not found in index.html');
html = html.replace(peerSrc, '<script defer src="./vendor/peerjs.min.js"></script>');
fs.writeFileSync(path.join(out, 'index.html'), html);

// modules, stylesheet and assets
fs.cpSync(path.join(root, 'src'), path.join(out, 'src'), { recursive: true });
fs.copyFileSync(path.join(root, 'style.css'), path.join(out, 'style.css'));
fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true });
fs.copyFileSync(path.join(__dirname, '..', 'build', 'icon.png'), path.join(out, 'icon.png'));

// three.js core + the addons the game imports (and what they import)
const vend = path.join(out, 'vendor', 'three');
fs.mkdirSync(path.join(vend, 'addons', 'loaders'), { recursive: true });
fs.mkdirSync(path.join(vend, 'addons', 'utils'), { recursive: true });
fs.copyFileSync(path.join(three, 'build', 'three.module.js'), path.join(vend, 'three.module.js'));
fs.copyFileSync(path.join(__dirname, '..', 'node_modules', 'peerjs', 'dist', 'peerjs.min.js'), path.join(out, 'vendor', 'peerjs.min.js'));
for (const f of ['loaders/GLTFLoader.js', 'utils/BufferGeometryUtils.js']) {
  fs.copyFileSync(path.join(three, 'examples', 'jsm', f), path.join(vend, 'addons', f));
}
console.log('Game prepared in', out);
