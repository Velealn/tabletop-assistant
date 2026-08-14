// preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    getVersion: () => ipcRenderer.invoke('get-version'),
    // Новые методы для обновлений
    onUpdateAvailable: (callback) => {
        ipcRenderer.on('update_available', (event, info) => callback(info));
    },
    onUpdateDownloaded: (callback) => {
        ipcRenderer.on('update_downloaded', (event, info) => callback(info));
    },
    restartApp: () => ipcRenderer.send('restart_app'),
});