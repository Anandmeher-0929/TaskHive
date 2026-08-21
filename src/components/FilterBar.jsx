import { ArrowUpDown } from 'lucide-react';

const PRIORITY_FILTERS = [
  { id: 'all', label: 'All priorities' },
  { id: 'high', label: 'High' },
  { id: 'medium', label: 'Medium' },
  { id: 'low', label: 'Low' }
];

const SORT_OPTIONS = [
  { id: 'created', label: 'Newest' },
  { id: 'dueDate', label: 'Due date' },
  { id: 'priority', label: 'Priority' }
];

export default function FilterBar({ priorityFilter, onPriorityChange, sortBy, onSortChange, showCompleted, onToggleShowCompleted }) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <select
        value={priorityFilter}
        onChange={(e) => onPriorityChange(e.target.value)}
        className="focus-ring bg-surface-raised border border-border rounded-xl px-3 py-1.5 text-xs font-medium text-ink-muted outline-none focus:border-accent transition-colors"
      >
        {PRIORITY_FILTERS.map((f) => (
          <option key={f.id} value={f.id}>
            {f.label}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-1.5 bg-surface-raised border border-border rounded-xl px-3 py-1.5">
        <ArrowUpDown size={12} className="text-ink-faint" />
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="focus-ring bg-transparent text-xs font-medium text-ink-muted outline-none"
        >
          {SORT_OPTIONS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {onToggleShowCompleted && (
        <button
          onClick={onToggleShowCompleted}
          className={`focus-ring text-xs font-medium px-3 py-1.5 rounded-xl border transition-colors ${
            showCompleted ? 'bg-accent-soft text-accent border-transparent' : 'border-border text-ink-muted hover:bg-surface-sunken'
          }`}
        >
          Show completed
        </button>
      )}
    </div>
  );
}
