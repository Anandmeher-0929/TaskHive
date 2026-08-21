import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { v4 as uuid } from 'uuid';
import { storage } from '../utils/storage';
import { isOverdue } from '../utils/dateUtils';

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({
    theme: 'dark',
    notificationsEnabled: true,
    defaultPriority: 'medium',
    startOfWeek: 'monday',
    githubUser: null,
    authUser: null,
    localAccount: null
  });
  const [loaded, setLoaded] = useState(false);
  const notifiedRef = useRef(new Set());

  useEffect(() => {
    (async () => {
      const data = await storage.getAll();
      setTasks(data.tasks || []);
      setCategories(data.categories || []);
      const storedSettings = data.settings || settings;
      if (!storedSettings.authUser && storedSettings.githubUser) {
        storedSettings.authUser = {
          name: storedSettings.githubUser.name || storedSettings.githubUser.login,
          email: storedSettings.githubUser.login,
          provider: 'github'
        };
      }
      setSettings(storedSettings);
      setLoaded(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist tasks whenever they change (after initial load)
  useEffect(() => {
    if (loaded) storage.saveTasks(tasks);
  }, [tasks, loaded]);

  useEffect(() => {
    if (loaded) storage.saveCategories(categories);
  }, [categories, loaded]);

  useEffect(() => {
    if (loaded) storage.saveSettings(settings);
  }, [settings, loaded]);

  // Notification polling for overdue / due-soon tasks
  useEffect(() => {
    if (!loaded || !settings.notificationsEnabled) return;
    const check = () => {
      const now = new Date();
      tasks.forEach((task) => {
        if (task.completed || !task.dueDate) return;
        const key = task.id;
        if (notifiedRef.current.has(key)) return;
        const due = new Date(`${task.dueDate}T${task.dueTime || '23:59'}`);
        const diffMinutes = (due - now) / 60000;
        if (diffMinutes <= 30 && diffMinutes > -1440) {
          storage.notify({
            title: isOverdue(task) ? 'Task overdue' : 'Task due soon',
            body: task.title
          });
          notifiedRef.current.add(key);
        }
      });
    };
    check();
    const interval = setInterval(check, 60000);
    return () => clearInterval(interval);
  }, [tasks, loaded, settings.notificationsEnabled]);

  const addTask = useCallback((task) => {
    const newTask = {
      id: uuid(),
      title: task.title?.trim() || 'Untitled task',
      description: task.description || '',
      dueDate: task.dueDate || null,
      dueTime: task.dueTime || null,
      priority: task.priority || settings.defaultPriority || 'medium',
      category: task.category || null,
      tags: task.tags || [],
      recurrence: task.recurrence || 'none',
      favorite: task.favorite || false,
      completed: false,
      completedAt: null,
      createdAt: new Date().toISOString()
    };
    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  }, [settings.defaultPriority]);

  const updateTask = useCallback((id, updates) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  }, []);

  const deleteTask = useCallback((id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleComplete = useCallback((id) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const completed = !t.completed;
        if (completed && t.recurrence && t.recurrence !== 'none' && t.dueDate) {
          // spawn next occurrence
          const next = { ...t };
          const date = new Date(t.dueDate);
          if (t.recurrence === 'daily') date.setDate(date.getDate() + 1);
          if (t.recurrence === 'weekly') date.setDate(date.getDate() + 7);
          if (t.recurrence === 'monthly') date.setMonth(date.getMonth() + 1);
          next.id = uuid();
          next.dueDate = date.toISOString().slice(0, 10);
          next.completed = false;
          next.completedAt = null;
          next.createdAt = new Date().toISOString();
          setTimeout(() => setTasks((p) => [next, ...p]), 0);
        }
        return { ...t, completed, completedAt: completed ? new Date().toISOString() : null };
      })
    );
  }, []);

  const toggleFavorite = useCallback((id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, favorite: !t.favorite } : t)));
  }, []);

  const addCategory = useCallback((category) => {
    const newCategory = { id: uuid(), name: category.name, color: category.color || '#7C5CFC' };
    setCategories((prev) => [...prev, newCategory]);
    return newCategory;
  }, []);

  const deleteCategory = useCallback((id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setTasks((prev) => prev.map((t) => (t.category === id ? { ...t, category: null } : t)));
  }, []);

  const updateSettings = useCallback((updates) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  const clearAllData = useCallback(async () => {
    await storage.clearAll();
    setTasks([]);
    setCategories([]);
  }, []);

  const exportData = useCallback(async () => storage.exportData(), []);
  const importData = useCallback(async (data) => {
    const result = await storage.importData(data);
    setTasks(result.tasks || []);
    setCategories(result.categories || []);
    setSettings(result.settings || settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const connectGithub = useCallback(async () => {
    const device = await storage.githubStartLogin();
    const deadline = Date.now() + (device.expires_in || 900) * 1000;
    let delay = Math.max((device.interval || 5) * 1000, 5000);
    while (Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      const result = await storage.githubPollLogin(device.device_code);
      if (result.profile) {
        updateSettings({ githubUser: result.profile, authUser: { name: result.profile.name, email: result.profile.login, provider: 'github' } });
        return result.profile;
      }
      if (result.pending) delay = Math.min(delay + 5000, 15000);
    }
    throw new Error('The GitHub login code expired. Please try again.');
  }, [updateSettings]);

  const disconnectGithub = useCallback(() => updateSettings({ githubUser: null }), [updateSettings]);

  const signOut = useCallback(() => updateSettings({ authUser: null }), [updateSettings]);

  const saveLocalAccount = useCallback(async ({ name, email, password }) => {
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
    const passwordHash = Array.from(new Uint8Array(buffer)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
    const account = { name: name.trim(), email: email.trim().toLowerCase(), passwordHash };
    updateSettings({ localAccount: account, authUser: { name: account.name, email: account.email, provider: 'local' } });
  }, [updateSettings]);

  const loginLocalAccount = useCallback(async ({ email, password }) => {
    const account = settings.localAccount;
    if (!account || account.email !== email.trim().toLowerCase()) throw new Error('No account found with that email.');
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
    const passwordHash = Array.from(new Uint8Array(buffer)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
    if (passwordHash !== account.passwordHash) throw new Error('The password is incorrect.');
    updateSettings({ authUser: { name: account.name, email: account.email, provider: 'local' } });
  }, [settings.localAccount, updateSettings]);

  const value = {
    tasks,
    categories,
    settings,
    authUser: settings.authUser,
    loaded,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    toggleFavorite,
    addCategory,
    deleteCategory,
    updateSettings,
    clearAllData,
    exportData,
    importData,
    connectGithub,
    disconnectGithub,
    signOut,
    saveLocalAccount,
    loginLocalAccount
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used within TaskProvider');
  return ctx;
}
