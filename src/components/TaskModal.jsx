import { useEffect, useRef, useState } from 'react';
import { X, Flag, Tag as TagIcon, Repeat } from 'lucide-react';

const PRIORITIES = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' }
];

const RECURRENCE = [
  { id: 'none', label: 'Does not repeat' },
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' }
];

const emptyForm = {
  title: '',
  description: '',
  dueDate: '',
  dueTime: '',
  priority: 'medium',
  category: '',
  tags: '',
  recurrence: 'none'
};

export default function TaskModal({ open, onClose, onSave, categories, initialTask }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const titleRef = useRef(null);

  useEffect(() => {
    if (open) {
      if (initialTask) {
        setForm({
          title: initialTask.title || '',
          description: initialTask.description || '',
          dueDate: initialTask.dueDate || '',
          dueTime: initialTask.dueTime || '',
          priority: initialTask.priority || 'medium',
          category: initialTask.category || '',
          tags: (initialTask.tags || []).join(', '),
          recurrence: initialTask.recurrence || 'none'
        });
      } else {
        setForm(emptyForm);
      }
      setErrors({});
      setTimeout(() => titleRef.current?.focus(), 50);
    }
  }, [open, initialTask]);

  useEffect(() => {
    function handleKey(e) {
      if (!open) return;
      if (e.key === 'Escape') onClose();
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleSubmit();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, form]);

  if (!open) return null;

  function validate() {
    const next = {};
    if (!form.title.trim()) next.title = 'Give the task a title.';
    if (form.dueTime && !form.dueDate) next.dueDate = 'Add a due date to set a time.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    onSave({
      ...form,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      category: form.category || null,
      dueDate: form.dueDate || null,
      dueTime: form.dueTime || null
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[2px] animate-fade-in" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-md h-full bg-surface-raised border-l border-border shadow-raised flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 className="font-display font-semibold text-lg">{initialTask ? 'Edit task' : 'New task'}</h2>
          <button onClick={onClose} className="focus-ring p-1.5 rounded-lg text-ink-faint hover:text-ink hover:bg-surface-sunken transition-colors" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
          <div>
            <label className="text-xs font-semibold text-ink-muted mb-1.5 block">Title</label>
            <input
              ref={titleRef}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="What needs to get done?"
              className={`focus-ring w-full bg-surface-sunken border rounded-xl px-3.5 py-2.5 text-sm outline-none transition-colors ${
                errors.title ? 'border-priority-high' : 'border-border focus:border-accent'
              }`}
            />
            {errors.title && <p className="text-xs text-priority-high mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="text-xs font-semibold text-ink-muted mb-1.5 block">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Add notes or details…"
              rows={3}
              className="focus-ring w-full bg-surface-sunken border border-border rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-accent transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-ink-muted mb-1.5 block">Due date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className={`focus-ring w-full bg-surface-sunken border rounded-xl px-3.5 py-2.5 text-sm outline-none transition-colors ${
                  errors.dueDate ? 'border-priority-high' : 'border-border focus:border-accent'
                }`}
              />
              {errors.dueDate && <p className="text-xs text-priority-high mt-1">{errors.dueDate}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-muted mb-1.5 block">Due time</label>
              <input
                type="time"
                value={form.dueTime}
                onChange={(e) => setForm({ ...form, dueTime: e.target.value })}
                className="focus-ring w-full bg-surface-sunken border border-border rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-accent transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-ink-muted mb-2 flex items-center gap-1.5">
              <Flag size={12} /> Priority
            </label>
            <div className="flex gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setForm({ ...form, priority: p.id })}
                  className={`focus-ring flex-1 text-sm font-medium py-2 rounded-xl border transition-colors ${
                    form.priority === p.id
                      ? 'text-white border-transparent'
                      : 'border-border text-ink-muted hover:bg-surface-sunken'
                  }`}
                  style={form.priority === p.id ? { background: `var(--priority-${p.id})` } : {}}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-ink-muted mb-1.5 block">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="focus-ring w-full bg-surface-sunken border border-border rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-accent transition-colors"
            >
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-ink-muted mb-1.5 flex items-center gap-1.5">
              <TagIcon size={12} /> Tags
            </label>
            <input
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="comma, separated, tags"
              className="focus-ring w-full bg-surface-sunken border border-border rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-accent transition-colors"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-ink-muted mb-1.5 flex items-center gap-1.5">
              <Repeat size={12} /> Recurrence
            </label>
            <select
              value={form.recurrence}
              onChange={(e) => setForm({ ...form, recurrence: e.target.value })}
              className="focus-ring w-full bg-surface-sunken border border-border rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-accent transition-colors"
            >
              {RECURRENCE.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border flex items-center justify-between gap-3">
          <p className="text-[11px] text-ink-faint font-mono">⌘/Ctrl + Enter to save</p>
          <div className="flex gap-2">
            <button onClick={onClose} className="focus-ring text-sm font-medium px-4 py-2 rounded-xl text-ink-muted hover:bg-surface-sunken transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="focus-ring text-sm font-semibold px-4 py-2 rounded-xl bg-accent text-white hover:brightness-110 shadow-soft transition-all active:scale-[0.98]"
            >
              Save task
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
