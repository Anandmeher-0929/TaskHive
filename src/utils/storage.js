const hasElectron = typeof window !== 'undefined' && window.flowline;

const LS_KEY = 'flowline-data-fallback';

function readLocalStorage() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to read local storage', e);
  }
  return {
    tasks: [],
    categories: [
      { id: 'work', name: 'Work', color: '#7C5CFC' },
      { id: 'personal', name: 'Personal', color: '#4C9AFF' },
      { id: 'errands', name: 'Errands', color: '#2FBF8F' }
    ],
    settings: {
      theme: 'dark',
      notificationsEnabled: true,
      defaultPriority: 'medium',
      startOfWeek: 'monday'
    }
  };
}

function writeLocalStorage(data) {
  localStorage.setItem(LS_KEY, JSON.stringify(data));
}

export const storage = {
  async getAll() {
    if (hasElectron) return window.flowline.getAll();
    return readLocalStorage();
  },
  async saveTasks(tasks) {
    if (hasElectron) return window.flowline.saveTasks(tasks);
    const data = readLocalStorage();
    data.tasks = tasks;
    writeLocalStorage(data);
    return true;
  },
  async saveCategories(categories) {
    if (hasElectron) return window.flowline.saveCategories(categories);
    const data = readLocalStorage();
    data.categories = categories;
    writeLocalStorage(data);
    return true;
  },
  async saveSettings(settings) {
    if (hasElectron) return window.flowline.saveSettings(settings);
    const data = readLocalStorage();
    data.settings = settings;
    writeLocalStorage(data);
    return true;
  },
  async clearAll() {
    if (hasElectron) return window.flowline.clearAll();
    localStorage.removeItem(LS_KEY);
    return readLocalStorage();
  },
  async exportData() {
    if (hasElectron) return window.flowline.exportData();
    return readLocalStorage();
  },
  async importData(data) {
    if (hasElectron) return window.flowline.importData(data);
    const current = readLocalStorage();
    const merged = { ...current, ...data };
    writeLocalStorage(merged);
    return merged;
  },
  async notify(payload) {
    if (hasElectron) return window.flowline.notify(payload);
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(payload.title, { body: payload.body });
    }
    return true;
  },
  async githubStartLogin() {
    if (!hasElectron) throw new Error('GitHub login is available in the desktop app only.');
    return window.flowline.githubStartLogin();
  },
  async githubPollLogin(deviceCode) {
    if (!hasElectron) throw new Error('GitHub login is available in the desktop app only.');
    return window.flowline.githubPollLogin(deviceCode);
  },
  onShortcut(channel, callback) {
    if (hasElectron) return window.flowline.onShortcut(channel, callback);
    return () => {};
  }
};
