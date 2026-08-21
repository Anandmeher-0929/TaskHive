import { useMemo } from 'react';
import { CheckCircle2, Circle, AlertCircle, Flag } from 'lucide-react';
import StatCard from '../components/StatCard.jsx';
import ProgressRing from '../components/ProgressRing.jsx';
import TaskCard from '../components/TaskCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { isDueToday, isOverdue } from '../utils/dateUtils';

export default function Dashboard({ tasks, categories, onToggleComplete, onToggleFavorite, onEdit, onDelete, onAddTask }) {
  const categoryMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);

  const stats = useMemo(() => {
    const completed = tasks.filter((t) => t.completed).length;
    const pending = tasks.filter((t) => !t.completed).length;
    const overdue = tasks.filter((t) => isOverdue(t)).length;
    const todayTasks = tasks.filter((t) => (isDueToday(t) || isOverdue(t)) && !t.completed);
    const todayCompleted = tasks.filter((t) => isDueToday(t) && t.completed).length;
    const todayTotal = todayTasks.length + todayCompleted;

    const byPriority = { high: 0, medium: 0, low: 0 };
    tasks.forEach((t) => {
      if (!t.completed) byPriority[t.priority] = (byPriority[t.priority] || 0) + 1;
    });

    return { completed, pending, overdue, todayTasks, todayCompleted, todayTotal, byPriority };
  }, [tasks]);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Pending tasks" value={stats.pending} icon={Circle} tint="var(--accent)" />
        <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} tint="var(--priority-low)" />
        <StatCard label="Overdue" value={stats.overdue} icon={AlertCircle} tint="var(--priority-high)" />
        <StatCard label="High priority" value={stats.byPriority.high} icon={Flag} tint="var(--priority-medium)" />
      </div>

      <div className="grid lg:grid-cols-[auto_1fr] gap-3.5">
        <div className="bg-surface-raised border border-border rounded-card p-5 shadow-soft flex items-center gap-5 animate-fade-in">
          <ProgressRing completed={stats.todayCompleted} total={stats.todayTotal} />
          <div>
            <h3 className="font-display font-semibold">Today's focus</h3>
            <p className="text-sm text-ink-muted mt-1">
              {stats.todayTotal === 0
                ? 'Nothing scheduled for today.'
                : `${stats.todayCompleted} of ${stats.todayTotal} tasks done`}
            </p>
          </div>
        </div>

        <div className="bg-surface-raised border border-border rounded-card p-5 shadow-soft animate-fade-in">
          <h3 className="font-display font-semibold mb-3">By priority</h3>
          <div className="flex flex-col gap-2.5">
            {['high', 'medium', 'low'].map((p) => {
              const total = stats.byPriority.high + stats.byPriority.medium + stats.byPriority.low;
              const pct = total === 0 ? 0 : Math.round((stats.byPriority[p] / total) * 100);
              return (
                <div key={p} className="flex items-center gap-3">
                  <span className="text-xs w-14 capitalize text-ink-muted">{p}</span>
                  <div className="flex-1 h-2 rounded-pill bg-surface-sunken overflow-hidden">
                    <div
                      className="h-full rounded-pill transition-all"
                      style={{ width: `${pct}%`, background: `var(--priority-${p})` }}
                    />
                  </div>
                  <span className="text-xs font-mono w-6 text-right text-ink-faint">{stats.byPriority[p]}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-display font-semibold mb-3">Today & overdue</h3>
        {stats.todayTasks.length === 0 ? (
          <EmptyState title="You're all caught up" subtitle="No tasks due today or overdue." actionLabel="Add a task" onAction={onAddTask} />
        ) : (
          <div className="flex flex-col gap-2.5">
            {stats.todayTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                category={categoryMap[task.category]}
                onToggleComplete={onToggleComplete}
                onToggleFavorite={onToggleFavorite}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
