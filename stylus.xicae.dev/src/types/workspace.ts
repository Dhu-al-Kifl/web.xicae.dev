export type BlockType =
  | 'paragraph'
  | 'heading_1'
  | 'heading_2'
  | 'heading_3'
  | 'todo'
  | 'bullet_list'
  | 'numbered_list'
  | 'toggle'
  | 'quote'
  | 'callout'
  | 'code'
  | 'math'
  | 'diagram'
  | 'image'
  | 'table'
  | 'database'
  | 'divider';

export interface BlockProperties {
  checked?: boolean;
  language?: string;
  collapsed?: boolean;
  icon?: string;
  color?: string;
  body?: string;
  imageData?: string;
  caption?: string;
  width?: 'compact' | 'full';
  tableData?: string[][];
  databaseData?: any;
}

export interface PageCommit {
  id: string;
  pageId: string;
  message: string;
  createdAt: number;
  blockCount: number;
  wordCount: number;
  snapshot: Page;
}

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  properties?: BlockProperties;
  children?: Block[];
}

export interface Page {
  id: string;
  parentId: string | null;
  title: string;
  icon?: string;
  coverColor?: string;
  fontFamily?: 'sans' | 'serif' | 'mono';
  blocks: Block[];
  createdAt: number;
  updatedAt: number;
  isFavorite?: boolean;
  isArchived?: boolean;
}

export interface WorkspaceSettings {
  activePageId: string | null;
  sidebarOpen: boolean;
  fullWidth: boolean;
  theme: 'light' | 'dark';
}

export interface SearchResult {
  pageId: string;
  pageTitle: string;
  pageIcon?: string;
  matchSnippet: string;
  blockId?: string;
}
