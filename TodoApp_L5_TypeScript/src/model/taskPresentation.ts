import { z } from 'zod';
import type { Priority, Task } from './schemas';

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const sortSchema = z.enum(['created', 'priority', 'due', 'title']);
export type SortKey = z.infer<typeof sortSchema>;
export const SORT_LABEL: Record<SortKey, string> = {
  created: 'Дата создания',
  priority: 'Приоритет',
  due: 'Срок выполнения',
  title: 'Название',
};

export const filterSchema = z.enum(['all', 'active', 'completed']);
export type TaskFilter = z.infer<typeof filterSchema>;
export const FILTER_LABEL: Record<TaskFilter, string> = {
  all: 'Все',
  active: 'Активные',
  completed: 'Готовые',
};

const priorityRank: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
const collator = new Intl.Collator('ru', { sensitivity: 'base' });
const byCreated = (a: Task, b: Task) => a.createdAt - b.createdAt || a.id.localeCompare(b.id);

export function sortTasks(tasks: readonly Task[], sort: SortKey): Task[] {
  return tasks.toSorted((a, b) => {
    switch (sort) {
      case 'priority':
        return priorityRank[a.priority] - priorityRank[b.priority] || byCreated(a, b);
      case 'due':
        if (a.dueDate === b.dueDate) return byCreated(a, b);
        if (a.dueDate === null) return 1;
        if (b.dueDate === null) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      case 'title':
        return collator.compare(a.title, b.title) || byCreated(a, b);
      case 'created':
        return byCreated(a, b);
    }
  });
}

export function localToday(now = new Date()): string {
  const year = now.getFullYear().toString().padStart(4, '0');
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isOverdue(task: Task, today: string): boolean {
  return !task.done && task.dueDate !== null && task.dueDate < today;
}

export function formatDueDate(date: string): string {
  return `${date.slice(8, 10)}.${date.slice(5, 7)}.${date.slice(0, 4)}`;
}

export const listPath = (id: Task['listId']) => `/lists/${encodeURIComponent(id)}`;
