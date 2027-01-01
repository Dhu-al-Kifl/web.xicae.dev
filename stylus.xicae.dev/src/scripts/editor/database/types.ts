export type ColumnType = 'title' | 'status' | 'tags' | 'date' | 'checkbox' | 'text';

export interface StatusOption {
  id: string;
  label: string;
  color: string;
}

export interface DatabaseColumn {
  id: string;
  name: string;
  type: ColumnType;
  options?: StatusOption[];
}

export interface DatabaseRow {
  id: string;
  [columnId: string]: any;
}

export interface DatabaseData {
  columns: DatabaseColumn[];
  rows: DatabaseRow[];
  currentView: 'table' | 'kanban' | 'gallery';
  filterStatus?: string;
  searchQuery?: string;
  sortDir?: 'none' | 'asc' | 'desc';
  sortColumnId?: string | null;
  sortDirection?: 'asc' | 'desc' | null;
}
