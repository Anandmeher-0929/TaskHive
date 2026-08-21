import { useMemo, useState } from 'react';
import TaskCard from '../components/TaskCard.jsx';
import FilterBar from '../components/FilterBar.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { sortTasks, isDueToday, isDueUpcoming, isOverdue } from '../utils/dateUtils';

export default function TaskListPage({ view, tasks, categories, searchQuery, activeCategory, onToggleComplete, onToggleFavorite, onEdit, onDelete, onAddTask }) {
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created');
  const [showCompleted, setShowCompleted] = useState(view === 'completed');

  const categoryMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);

  const filtered = useMemo(() => {
    let list = [...tasks];

    if (view === 'today') list = list.filter((t) => isDueToday(t) || (isOverdue(t) && !t.completed));
    if (view === 'upcoming') list = list.filter((t) => isDueUpcoming(t));
    if (view === 'completed') list = list.filter((t) => t.completed);
    if (view === 'favorites') list = list.filter((t) => t.favorite);
    if (view === 'category' && activeCategory) list = list.filter((t) => t.category === activeCategory);

    if (view !== 'completed' && !showCompleted) list = list.filter((t) => !t.completed);

    if (priorityFilter !== 'all') list = list.filter((t) => t.priority === priorityFilter);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q) ||
          t.tags?.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    return sortTasks(list, sortBy);
  }, [tasks, view, activeCategory, showCompleted, priorityFilter, sortBy, searchQuery]);

  const emptyCopy = {
    all: { title: 'No tasks yet', subtitle: 'Create your first task to get started.' },
    today: { title: "Nothing due today", subtitle: 'Enjoy the clear runway, or add something new.' },
    upcoming: { title: 'Nothing on the horizon', subtitle: 'Tasks due in the next two weeks will show up here.' },
    completed: { title: 'No completed tasks', subtitle: 'Finished tasks will collect here.' },
    favorites: { title: 'No favorites yet', subtitle: 'Star a task to pin it here.' },
    category: { title: 'No tasks in this category', subtitle: 'Assign tasks to this category to see them here.' }
  };

  return (
    <div>
      <FilterBar
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        showCompleted={view === 'completed' ? true : showCompleted}
        onToggleShowCompleted={view === 'completed' ? null : () => setShowCompleted((v) => !v)}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title={emptyCopy[view]?.title || 'No tasks found'}
          subtitle={emptyCopy[view]?.subtitle}
          actionLabel={view !== 'completed' ? 'Add a task' : undefined}
          onAction={onAddTask}
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {filtered.map((task) => (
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
  );
}
