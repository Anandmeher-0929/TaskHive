import {
  isToday,
  isPast,
  isTomorrow,
  format,
  parseISO,
  startOfDay,
  isWithinInterval,
  addDays
} from 'date-fns';

export function toDate(value) {
  if (!value) return null;
  return typeof value === 'string' ? parseISO(value) : value;
}

export function isOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  const due = toDate(task.dueDate);
  return isPast(due) && !isToday(due);
}

export function isDueToday(task) {
  if (!task.dueDate) return false;
  return isToday(toDate(task.dueDate));
}

export function isDueUpcoming(task) {
  if (!task.dueDate || task.completed) return false;
  const due = toDate(task.dueDate);
  const today = startOfDay(new Date());
  return isWithinInterval(due, { start: addDays(today, 1), end: addDays(today, 14) }) || isTomorrow(due);
}

export function formatDueDate(dueDate, dueTime) {
  if (!dueDate) return '';
  const date = toDate(dueDate);
  let label;
  if (isToday(date)) label = 'Today';
  else if (isTomorrow(date)) label = 'Tomorrow';
  else label = format(date, 'MMM d');
  return dueTime ? `${label}, ${dueTime}` : label;
}

export function sortTasks(tasks, sortBy) {
  const copy = [...tasks];
  switch (sortBy) {
    case 'priority': {
      const order = { high: 0, medium: 1, low: 2 };
      return copy.sort((a, b) => order[a.priority] - order[b.priority]);
    }
    case 'dueDate':
      return copy.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    case 'created':
    default:
      return copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
}
