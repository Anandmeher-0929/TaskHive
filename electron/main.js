const { app, BrowserWindow, ipcMain, Menu, Notification, shell } = require('electron');
const path = require('path');
const Store = require('electron-store');

const githubClientId = process.env.GITHUB_CLIENT_ID || '';

const store = new Store({
  name: 'flowline-data',
  defaults: {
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
  }
});

let mainWindow;
const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: store.get('settings.theme') === 'light' ? '#F7F7FB' : '#0F0E17',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  buildMenu();
}

function buildMenu() {
  const send = (channel) => mainWindow && mainWindow.webContents.send(channel);

  const template = [
    ...(process.platform === 'darwin'
      ? [{ label: app.name, submenu: [{ role: 'about' }, { type: 'separator' }, { role: 'quit' }] }]
      : []),
    {
      label: 'File',
      submenu: [
        { label: 'New Task', accelerator: 'CmdOrCtrl+N', click: () => send('shortcut:new-task') },
        { type: 'separator' },
        { role: 'quit' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { label: 'Find', accelerator: 'CmdOrCtrl+F', click: () => send('shortcut:search') },
        { type: 'separator' },
        { role: 'undo' },
        { role: 'redo' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' }
      ]
    },
    {
      label: 'View',
      submenu: [{ role: 'reload' }, { role: 'toggledevtools' }, { type: 'separator' }, { role: 'togglefullscreen' }]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// ---- IPC: data persistence ----
ipcMain.handle('store:get-all', () => ({
  tasks: store.get('tasks'),
  categories: store.get('categories'),
  settings: store.get('settings')
}));

ipcMain.handle('store:save-tasks', (_evt, tasks) => {
  store.set('tasks', tasks);
  return true;
});

ipcMain.handle('store:save-categories', (_evt, categories) => {
  store.set('categories', categories);
  return true;
});

ipcMain.handle('store:save-settings', (_evt, settings) => {
  store.set('settings', settings);
  return true;
});

ipcMain.handle('store:clear-all', () => {
  store.clear();
  return store.store;
});

ipcMain.handle('store:export', () => store.store);

ipcMain.handle('store:import', (_evt, data) => {
  if (data.tasks) store.set('tasks', data.tasks);
  if (data.categories) store.set('categories', data.categories);
  if (data.settings) store.set('settings', data.settings);
  return store.store;
});

// ---- IPC: native notifications ----
ipcMain.handle('notify:send', (_evt, { title, body }) => {
  if (Notification.isSupported()) {
    new Notification({ title, body }).show();
  }
  return true;
});

// GitHub device flow keeps the OAuth client secret out of the desktop app.
ipcMain.handle('github:start-login', async () => {
  if (!githubClientId) {
    throw new Error('GitHub login is not configured. Set GITHUB_CLIENT_ID before starting TaskTrack.');
  }

  const response = await fetch('https://github.com/login/device/code', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: githubClientId, scope: 'read:user' })
  });
  if (!response.ok) throw new Error('GitHub could not start the login flow.');
  const data = await response.json();
  await shell.openExternal(data.verification_uri);
  return data;
});

ipcMain.handle('github:poll-login', async (_evt, { deviceCode }) => {
  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: githubClientId, device_code: deviceCode, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' })
  });
  const data = await response.json();
  if (data.error === 'authorization_pending' || data.error === 'slow_down') return { pending: true };
  if (!response.ok || !data.access_token) throw new Error(data.error_description || 'GitHub login failed.');

  const profileResponse = await fetch('https://api.github.com/user', {
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${data.access_token}`, 'User-Agent': 'TaskTrack' }
  });
  if (!profileResponse.ok) throw new Error('GitHub profile could not be loaded.');
  const profile = await profileResponse.json();
  return { profile: { login: profile.login, name: profile.name || profile.login, avatarUrl: profile.avatar_url } };
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
