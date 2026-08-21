const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('flowline', {
  getAll: () => ipcRenderer.invoke('store:get-all'),
  saveTasks: (tasks) => ipcRenderer.invoke('store:save-tasks', tasks),
  saveCategories: (categories) => ipcRenderer.invoke('store:save-categories', categories),
  saveSettings: (settings) => ipcRenderer.invoke('store:save-settings', settings),
  clearAll: () => ipcRenderer.invoke('store:clear-all'),
  exportData: () => ipcRenderer.invoke('store:export'),
  importData: (data) => ipcRenderer.invoke('store:import', data),
  notify: (payload) => ipcRenderer.invoke('notify:send', payload),
  githubStartLogin: () => ipcRenderer.invoke('github:start-login'),
  githubPollLogin: (deviceCode) => ipcRenderer.invoke('github:poll-login', { deviceCode }),
  onShortcut: (channel, callback) => {
    const valid = ['shortcut:new-task', 'shortcut:search'];
    if (!valid.includes(channel)) return;
    const listener = () => callback();
    ipcRenderer.on(channel, listener);
    return () => ipcRenderer.removeListener(channel, listener);
  }
});
