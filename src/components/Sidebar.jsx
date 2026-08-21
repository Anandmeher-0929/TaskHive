import {
  LayoutGrid,
  ListTodo,
  CalendarDays,
  CalendarClock,
  CheckCircle2,
  Star,
  Folder,
  Settings as SettingsIcon,
  Zap,
  Plus
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'all', label: 'My Tasks', icon: ListTodo },
  { id: 'today', label: 'Today', icon: CalendarDays },
  { id: 'upcoming', label: 'Upcoming', icon: CalendarClock },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 },
  { id: 'favorites', label: 'Favorites', icon: Star }
];

export default function Sidebar({ view, onNavigate, counts, categories, activeCategory, onSelectCategory, onNewCategory }) {
  return (
    <aside className="hidden md:flex flex-col w-64 shrink-0 h-full bg-surface-raised border-r border-border px-4 py-5">
      <div className="flex items-center gap-2 px-2 mb-8">
        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shadow-soft">
          <Zap size={18} className="text-white" strokeWidth={2.5} />
        </div>
        <span className="font-display font-bold text-lg tracking-tight">TaskTrack</span>
      </div>

      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = view === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`focus-ring group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-accent-soft text-accent'
                  : 'text-ink-muted hover:bg-surface-sunken hover:text-ink'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={17} strokeWidth={2.2} />
                {item.label}
              </span>
              {counts[item.id] > 0 && (
                <span
                  className={`text-xs font-mono px-1.5 py-0.5 rounded-md ${
                    isActive ? 'bg-accent text-white' : 'bg-surface-sunken text-ink-faint'
                  }`}
                >
                  {counts[item.id]}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-8">
        <div className="flex items-center justify-between px-3 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-faint">Categories</span>
          <button
            onClick={onNewCategory}
            className="focus-ring text-ink-faint hover:text-accent rounded-md p-0.5 transition-colors"
            aria-label="Add category"
          >
            <Plus size={14} />
          </button>
        </div>
        <div className="flex flex-col gap-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`focus-ring flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${
                activeCategory === cat.id
                  ? 'bg-accent-soft text-accent font-medium'
                  : 'text-ink-muted hover:bg-surface-sunken hover:text-ink'
              }`}
            >
              <Folder size={15} style={{ color: cat.color }} strokeWidth={2.2} />
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-auto pt-4">
        <button
          onClick={() => onNavigate('settings')}
          className={`focus-ring flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium w-full transition-colors ${
            view === 'settings' ? 'bg-accent-soft text-accent' : 'text-ink-muted hover:bg-surface-sunken hover:text-ink'
          }`}
        >
          <SettingsIcon size={17} strokeWidth={2.2} />
          Settings
        </button>
      </div>
    </aside>
  );
}
