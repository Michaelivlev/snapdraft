const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('cap', {
  onInit: cb => ipcRenderer.on('init', (e, d) => cb(d)),
  done: r => ipcRenderer.send('ov:done', r),
  onStatus: cb => ipcRenderer.on('status', (e, d) => cb(d))
});
