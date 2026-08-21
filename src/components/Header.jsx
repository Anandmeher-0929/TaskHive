import { Search, Plus, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';

const GREETINGS = ['Good morning', 'Good afternoon', 'Good evening'];
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return GREETINGS[0];
  if (hour < 18) return GREETINGS[1];
  return GREETINGS[2];
}

export default function Header({ title, subtitle, userName, searchQuery, onSearchChange, onAddTask, searchInputRef }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="flex flex-col gap-4 pb-6 animate-fade-in">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-display text-xl md:text-2xl text-ink font-bold tracking-tight">{getGreeting()}{userName ? `, ${userName}` : ''}</p>
          <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight mt-0.5">{title}</h1>
          {subtitle && <p className="text-sm text-ink-muted mt-1">{subtitle}</p>}
        </div>
        <button
          onClick={toggleTheme}
          className="focus-ring w-9 h-9 rounded-xl bg-surface-raised border border-border flex items-center justify-center text-ink-muted hover:text-accent transition-colors shrink-0"
          aria-label="Toggle theme"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            ref={searchInputRef}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks…"
            className="focus-ring w-full bg-surface-raised border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-ink-faint outline-none focus:border-accent transition-colors"
          />
        </div>
        <button
          onClick={onAddTask}
          className="focus-ring flex items-center gap-1.5 bg-accent hover:brightness-110 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-soft transition-all active:scale-[0.98]"
        >
          <Plus size={16} strokeWidth={2.5} />
          Add Task
        </button>
      </div>
    </header>
  );
}
