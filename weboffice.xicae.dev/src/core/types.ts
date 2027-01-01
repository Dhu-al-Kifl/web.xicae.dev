export type AppId = 'home' | 'docs' | 'sheets' | 'slides' | 'pdf' | 'notes' | 'vault';

export interface DocComment {
  id: string;
  author: string;
  text: string;
  quote?: string;
  resolved?: boolean;
  createdAt: number;
}

export interface DocSnapshot {
  id: string;
  label: string;
  html: string;
  markdown: string;
  createdAt: number;
}

export interface DocRecord {
  id: string;
  title: string;
  html: string;
  markdown: string;
  pageSize: 'a4' | 'letter' | 'legal' | 'endless';
  orientation?: 'portrait' | 'landscape';
  margins?: 'compact' | 'normal' | 'wide';
  lineHeight?: string;
  paperTheme?: 'dark' | 'light';
  fontFamily: string;
  headerText?: string;
  footerText?: string;
  wordGoal?: number;
  preset?: string;
  comments: DocComment[];
  snapshots: DocSnapshot[];
  updatedAt: number;
  createdAt: number;
}

export type CellFormatKind = 'general' | 'number' | 'currency' | 'percent' | 'date';

export interface CellStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  align?: 'left' | 'center' | 'right';
  color?: string;
  bg?: string;
  border?: boolean;
  wrap?: boolean;
  fontSize?: number;
  format?: CellFormatKind;
  currency?: '$' | '€' | '£' | '₹' | '¥';
  decimals?: number;
}

export interface ConditionalRule {
  id: string;
  range: string;
  operator: '>' | '<' | '>=' | '<=' | '=' | 'contains';
  value: string;
  color: string;
  bg: string;
}

export interface SheetChartConfig {
  type: 'bar' | 'line' | 'area' | 'pie';
  labelCol: number;
  valueCol: number;
  startRow: number;
  endRow: number;
  title: string;
}

export interface SheetTab {
  id: string;
  name: string;
  rows: number;
  cols: number;
  cells: Record<string, string>;
  styles: Record<string, CellStyle>;
  colWidths: Record<number, number>;
  rowHeights?: Record<number, number>;
  freezeRow: boolean;
  freezeCol: boolean;
  rules: ConditionalRule[];
  merges?: string[];
  validations?: Record<string, string[]>;
  chart?: SheetChartConfig;
}

export interface WorkbookRecord {
  id: string;
  title: string;
  activeSheetId: string;
  sheets: SheetTab[];
  namedRanges?: Record<string, string>;
  updatedAt: number;
  createdAt: number;
}

export type SlideLayout = 'hero' | 'bullets' | 'columns' | 'metrics' | 'quote' | 'image' | 'fullimage' | 'code';
export type SlideTheme = 'obsidian' | 'gold' | 'minimal' | 'ivory' | 'slate' | 'crimson';
export type SlideTransition = 'none' | 'fade' | 'slide';

export interface SlideMetric {
  value: string;
  label: string;
}

export interface SlideElement {
  id: string;
  kind: 'badge' | 'callout' | 'note';
  text: string;
  x: number;
  y: number;
  color?: string;
}

export interface SlideItem {
  id: string;
  layout: SlideLayout;
  title: string;
  subtitle: string;
  bullets: string[];
  rightBullets?: string[];
  metrics?: SlideMetric[];
  imageUrl?: string;
  imageFit?: 'contain' | 'cover';
  elements?: SlideElement[];
  customBg?: string;
  customAccent?: string;
  fontScale?: number;
  notes: string;
}

export interface DeckRecord {
  id: string;
  title: string;
  theme: SlideTheme;
  aspect: '16:9' | '4:3';
  transition: SlideTransition;
  slides: SlideItem[];
  updatedAt: number;
  createdAt: number;
}

export interface NoteRecord {
  id: string;
  title: string;
  content: string;
  pinned?: boolean;
  updatedAt: number;
  createdAt: number;
}

export interface WorkspaceBackup {
  version: 2;
  exportedAt: string;
  docs: DocRecord[];
  workbooks: WorkbookRecord[];
  decks: DeckRecord[];
  notes: NoteRecord[];
}
