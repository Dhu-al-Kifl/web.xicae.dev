import type { DatabaseData } from './types';
import { createId } from '../../storage/defaultData';

export function createDefaultDatabase(initialView: 'table' | 'kanban' = 'table'): DatabaseData {
  return {
    currentView: initialView,
    columns: [
      { id: 'col_title', name: 'Task', type: 'title' },
      {
        id: 'col_status',
        name: 'Status',
        type: 'status',
        options: [
          { id: 'todo', label: 'To Do', color: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300' },
          { id: 'in_progress', label: 'In Progress', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
          { id: 'done', label: 'Done', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' },
        ],
      },
      { id: 'col_tags', name: 'Tags', type: 'tags' },
      { id: 'col_date', name: 'Due Date', type: 'date' },
    ],
    rows: [
      {
        id: createId(),
        col_title: 'System Architecture Spec',
        col_status: 'done',
        col_tags: 'Architecture',
        col_date: '2026-11-15',
      },
      {
        id: createId(),
        col_title: 'Local Database & Kanban',
        col_status: 'in_progress',
        col_tags: 'Core',
        col_date: '2026-11-18',
      },
      {
        id: createId(),
        col_title: 'Workspace Template Library',
        col_status: 'todo',
        col_tags: 'Templates',
        col_date: '2026-11-20',
      },
    ],
  };
}
