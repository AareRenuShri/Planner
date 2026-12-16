const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronPlanner', {
  readData: () => ipcRenderer.invoke('planner:read'),
  writeData: (data) => ipcRenderer.invoke('planner:write', data),
  getDataPath: () => ipcRenderer.invoke('planner:path'),
  onExternalUpdate: (callback) => {
    const handler = (_event, data) => callback(data);
    ipcRenderer.on('planner:external-update', handler);
    return () => ipcRenderer.removeListener('planner:external-update', handler);
  },
});
