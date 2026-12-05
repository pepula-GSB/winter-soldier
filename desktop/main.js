// Winter Soldier – desktop shell (Electron): fullscreen window, offline game files, auto-update from GitHub Releases.
const { app, BrowserWindow, protocol, net, ipcMain } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
const { autoUpdater } = require('electron-updater');

const GAME_DIR = path.join(__dirname, 'game');

// Serve the game from app://game/... so ES modules, fetch() and localStorage behave like on a website.
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

// Keep nick, look and scores from the app's old name (Front Zimowy) after the rename.
{
  const fs = require('fs');
  const legacy = path.join(app.getPath('appData'), 'Front Zimowy');
  if (fs.existsSync(legacy)) app.setPath('userData', legacy);
}

if (!app.requestSingleInstanceLock()) app.quit();

let win = null;
let updateState = { state: 'idle' };

function send(state, extra = {}) {
  updateState = { state, ...extra };
  if (win && !win.isDestroyed()) win.webContents.send('update-status', updateState);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    fullscreen: true,
    backgroundColor: '#cdd9e3',
    title: 'Winter Soldier',
    icon: path.join(__dirname, 'game', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false },
  });
  win.setMenu(null);
  win.loadURL('app://game/index.html');

  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  // Open external links (e.g. GitHub) in the normal browser, never inside the game window.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) require('electron').shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('did-finish-load', () => send(updateState.state, updateState));
}

function setupUpdater() {
  if (!app.isPackaged) return; // no updates when run from source (npm start)
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('checking-for-update', () => send('checking'));
  autoUpdater.on('update-available', (i) => send('downloading', { version: i.version }));
  autoUpdater.on('download-progress', (p) => send('downloading', { version: updateState.version, percent: Math.round(p.percent) }));
  autoUpdater.on('update-not-available', () => send('latest', { version: app.getVersion() }));
  autoUpdater.on('update-downloaded', (i) => send('ready', { version: i.version }));
  autoUpdater.on('error', () => send('error'));
  autoUpdater.checkForUpdates().catch(() => send('error'));
  // keep checking while the game stays open
  setInterval(() => autoUpdater.checkForUpdates().catch(() => {}), 30 * 60 * 1000);
}

ipcMain.on('quit', () => app.quit());
ipcMain.on('install-update', () => autoUpdater.quitAndInstall(true, true));
ipcMain.handle('app-version', () => app.getVersion());

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

app.whenReady().then(() => {
  protocol.handle('app', (req) => {
    const { pathname } = new URL(req.url);
    const file = path.normalize(path.join(GAME_DIR, decodeURIComponent(pathname)));
    if (!file.startsWith(GAME_DIR)) return new Response('Forbidden', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
  setupUpdater();
});

app.on('window-all-closed', () => app.quit());
