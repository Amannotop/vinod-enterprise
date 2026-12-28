const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', { get: () => ipcRenderer.invoke('key:get'), set: (k) => ipcRenderer.invoke('key:set', k), clear: () => ipcRenderer.invoke('key:clear') });
