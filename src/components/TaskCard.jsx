import { useState, useRef, useEffect } from 'react';
import { Star, MoreHorizontal, Pencil, Trash2, Clock, AlertCircle, Repeat } from 'lucide-react';
import { formatDueDate, isOverdue } from '../utils/dateUtils';

const PRIORITY_LABEL = { high: 'High', medium: 'Medium', low: 'Low' };

export default function TaskCard({ task, category, onToggleComplete, onToggleFavorite, onEdit, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const overdue = isOverdue(task);

  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div
      className={`group relative flex items-start gap-3 bg-surface-raised border border-border rounded-card pl-4 pr-3 py-3.5 shadow-soft hover:shadow-raised transition-all animate-fade-in ${
        task.completed ? 'opacity-60' : ''
      }`}
      style={{ borderColor: undefined }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
    >
      <span
        className="absolute left-0 top-3 bottom-3 w-1 rounded-full"
        style={{ background: `var(--priority-${task.priority})` }}
        aria-hidden
      />

      <button
        onClick={() => onToggleComplete(task.id)}
        className={`focus-ring mt-0.5 shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
          task.completed ? 'bg-accent border-accent' : 'border-border hover:border-accent'
        }`}
        aria-label={task.completed ? 'Mark as not completed' : 'Mark as completed'}
      >
        {task.completed && (
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
            <path d="M2 6.5L4.5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={`text-sm font-medium leading-snug ${task.completed ? 'line-through text-ink-faint' : 'text-ink'}`}>
            {task.title}
          </p>
        </div>
        {task.description && (
          <p className="text-xs text-ink-muted mt-1 line-clamp-2">{task.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
          {task.dueDate && (
            <span
              className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-pill"
              style={
                overdue
                  ? { background: 'color-mix(in srgb, var(--priority-high) 15%, transparent)', color: 'var(--priority-high)' }
                  : { background: 'var(--surface-sunken)', color: 'var(--ink-muted)' }
              }
            >
              {overdue ? <AlertCircle size={11} /> : <Clock size={11} />}
              {formatDueDate(task.dueDate, task.dueTime)}
            </span>
          )}
          <span className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-pill bg-surface-sunken text-ink-muted">
            {PRIORITY_LABEL[task.priority]}
          </span>
          {category && (
            <span
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-pill"
              style={{ background: `${category.color}1A`, color: category.color }}
            >
              {category.name}
            </span>
          )}
          {task.recurrence && task.recurrence !== 'none' && (
            <span className="inline-flex items-center gap-1 text-[11px] text-ink-faint">
              <Repeat size={11} />
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => onToggleFavorite(task.id)}
          className="focus-ring p-1.5 rounded-lg text-ink-faint hover:text-priority-medium transition-colors"
          aria-label={task.favorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Star size={16} fill={task.favorite ? 'currentColor' : 'none'} className={task.favorite ? 'text-priority-medium' : ''} />
        </button>
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="focus-ring p-1.5 rounded-lg text-ink-faint hover:text-ink hover:bg-surface-sunken transition-colors"
            aria-label="More options"
          >
            <MoreHorizontal size={16} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-9 z-10 w-36 bg-surface-raised border border-border rounded-xl shadow-raised py-1 animate-fade-in">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onEdit(task);
                }}
                className="focus-ring w-full flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-surface-sunken transition-colors"
              >
                <Pencil size={14} /> Edit
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(task.id);
                }}
                className="focus-ring w-full flex items-center gap-2 px-3 py-2 text-sm text-priority-high hover:bg-surface-sunken transition-colors"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
