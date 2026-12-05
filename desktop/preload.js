// Small, explicit bridge between the game page and the desktop shell.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  quit: () => ipcRenderer.send('quit'),
  installUpdate: () => ipcRenderer.send('install-update'),
  version: () => ipcRenderer.invoke('app-version'),
  onUpdate: (fn) => ipcRenderer.on('update-status', (_e, s) => fn(s)),
});
