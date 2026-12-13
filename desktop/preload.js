const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  capture: (mode, delay) => ipcRenderer.invoke('capture', mode, delay),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSettings: s => ipcRenderer.invoke('settings:set', s),
  saveFile: (name, data) => ipcRenderer.invoke('save', name, data),
  copyImage: dataUrl => ipcRenderer.invoke('copy-image', dataUrl),
  onImage: cb => ipcRenderer.on('image', (e, d, o) => cb(d, o)),
  onOpenSettings: cb => ipcRenderer.on('open-settings', () => cb())
});
