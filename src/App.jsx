import { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { useTasks } from './context/TaskContext.jsx';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import TaskModal from './components/TaskModal.jsx';
import Dashboard from './pages/Dashboard.jsx';
import TaskListPage from './pages/TaskListPage.jsx';
import Settings from './pages/Settings.jsx';
import AuthPage from './pages/AuthPage.jsx';
import { isDueToday, isDueUpcoming, isOverdue } from './utils/dateUtils';
import { storage } from './utils/storage';

const TITLES = {
  dashboard: 'Dashboard',
  all: 'My Tasks',
  today: 'Today',
  upcoming: 'Upcoming',
  completed: 'Completed',
  favorites: 'Favorites',
  category: 'Category',
  settings: 'Settings'
};

function AppShell() {
  const {
    tasks,
    categories,
    settings,
    loaded,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    toggleFavorite,
    addCategory,
    updateSettings,
    clearAllData,
    exportData,
    importData,
    connectGithub,
    disconnectGithub,
    signOut
  } = useTasks();

  const [view, setView] = useState('dashboard');
  const [activeCategory, setActiveCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const searchInputRef = useRef(null);

  const counts = useMemo(
    () => ({
      all: tasks.filter((t) => !t.completed).length,
      today: tasks.filter((t) => (isDueToday(t) || isOverdue(t)) && !t.completed).length,
      upcoming: tasks.filter((t) => isDueUpcoming(t)).length,
      completed: tasks.filter((t) => t.completed).length,
      favorites: tasks.filter((t) => t.favorite && !t.completed).length
    }),
    [tasks]
  );

  // Keyboard shortcuts + native menu shortcuts from Electron
  useEffect(() => {
    function handleKey(e) {
      const cmd = e.metaKey || e.ctrlKey;
      if (cmd && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        openAddModal();
      }
      if (cmd && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleKey);
    const off1 = storage.onShortcut('shortcut:new-task', openAddModal);
    const off2 = storage.onShortcut('shortcut:search', () => searchInputRef.current?.focus());
    return () => {
      window.removeEventListener('keydown', handleKey);
      off1 && off1();
      off2 && off2();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openAddModal() {
    setEditingTask(null);
    setModalOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  function handleSaveTask(formData) {
    if (editingTask) updateTask(editingTask.id, formData);
    else addTask(formData);
  }

  function handleNavigate(next) {
    setView(next);
    setActiveCategory(null);
    setMobileNavOpen(false);
  }

  function handleSelectCategory(id) {
    setActiveCategory(id);
    setView('category');
    setMobileNavOpen(false);
  }

  function handleNewCategory() {
    const name = window.prompt('Category name');
    if (name && name.trim()) {
      const palette = ['#7C5CFC', '#4C9AFF', '#2FBF8F', '#F5A623', '#FF6B6B'];
      addCategory({ name: name.trim(), color: palette[categories.length % palette.length] });
    }
  }

  const activeCategoryObj = categories.find((c) => c.id === activeCategory);
  const pageTitle = view === 'category' ? activeCategoryObj?.name || 'Category' : TITLES[view];

  if (!loaded) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-surface text-ink-faint text-sm">
        Loading TaskTrack…
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex bg-surface text-ink font-body overflow-hidden">
      <Sidebar
        view={view}
        onNavigate={handleNavigate}
        counts={counts}
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        onNewCategory={handleNewCategory}
      />

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileNavOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-64">
            <Sidebar
              view={view}
              onNavigate={handleNavigate}
              counts={counts}
              categories={categories}
              activeCategory={activeCategory}
              onSelectCategory={handleSelectCategory}
              onNewCategory={handleNewCategory}
            />
          </div>
        </div>
      )}

      <main className="flex-1 min-w-0 overflow-y-auto px-5 md:px-10 py-6">
        <div className="flex items-center justify-between md:hidden mb-2">
          <button
            onClick={() => setMobileNavOpen((v) => !v)}
            className="focus-ring p-2 rounded-lg text-ink-muted hover:bg-surface-sunken"
            aria-label="Toggle navigation"
          >
            {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <div className="max-w-5xl mx-auto">
          {view !== 'settings' && (
            <Header
              title={pageTitle}
              subtitle={
                view === 'dashboard'
                  ? "Here's how things are shaping up."
                  : undefined
              }
              userName={settings.authUser?.name || settings.githubUser?.name || settings.githubUser?.login}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onAddTask={openAddModal}
              searchInputRef={searchInputRef}
            />
          )}

          {view === 'settings' && (
            <div className="mb-6 animate-fade-in">
              <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight">Settings</h1>
              <p className="text-sm text-ink-muted mt-1">Configure TaskTrack to fit how you work.</p>
            </div>
          )}

          {view === 'dashboard' && (
            <Dashboard
              tasks={tasks}
              categories={categories}
              onToggleComplete={toggleComplete}
              onToggleFavorite={toggleFavorite}
              onEdit={openEditModal}
              onDelete={deleteTask}
              onAddTask={openAddModal}
            />
          )}

          {['all', 'today', 'upcoming', 'completed', 'favorites', 'category'].includes(view) && (
            <TaskListPage
              view={view}
              tasks={tasks}
              categories={categories}
              searchQuery={searchQuery}
              activeCategory={activeCategory}
              onToggleComplete={toggleComplete}
              onToggleFavorite={toggleFavorite}
              onEdit={openEditModal}
              onDelete={deleteTask}
              onAddTask={openAddModal}
            />
          )}

          {view === 'settings' && (
            <Settings
              tasks={tasks}
              categories={categories}
              settings={settings}
              onUpdateSettings={updateSettings}
              onExport={exportData}
              onImport={importData}
              onClearAll={clearAllData}
              onConnectGithub={connectGithub}
              onDisconnectGithub={disconnectGithub}
              onSignOut={signOut}
            />
          )}
        </div>
      </main>

      <TaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
        categories={categories}
        initialTask={editingTask}
      />
    </div>
  );
}

export default function App() {
  const { settings, updateSettings, loaded, authUser, connectGithub, saveLocalAccount, loginLocalAccount } = useTasks();

  return (
    <ThemeProvider
      initialTheme={loaded ? settings.theme : 'dark'}
      onThemeChange={(next) => updateSettings({ theme: next })}
    >
      {loaded && !authUser ? (
        <AuthPage
          onLocalRegister={saveLocalAccount}
          onLocalLogin={loginLocalAccount}
        />
      ) : (
        <AppShell />
      )}
    </ThemeProvider>
  );
}
