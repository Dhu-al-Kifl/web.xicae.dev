import type { BlockType } from '../../types/workspace';
import { createDefaultDatabase } from './database/defaultDatabase';

export interface SlashMenuItem {
  type: BlockType;
  title: string;
  desc: string;
  icon: string;
  keywords: string[];
  defaultProperties?: any;
  templateId?: string;
}

export const SLASH_COMMANDS: SlashMenuItem[] = [
  { type: 'paragraph', title: 'Text', desc: 'Plain text with rich formatting', icon: '¶', keywords: ['text', 'paragraph', 'plain'] },
  { type: 'heading_1', title: 'Heading 1', desc: 'Big section heading', icon: 'H1', keywords: ['h1', 'heading', 'title', 'header'] },
  { type: 'heading_2', title: 'Heading 2', desc: 'Medium section heading', icon: 'H2', keywords: ['h2', 'heading', 'subtitle'] },
  { type: 'heading_3', title: 'Heading 3', desc: 'Small section heading', icon: 'H3', keywords: ['h3', 'heading', 'sub'] },
  { type: 'todo', title: 'To-do List', desc: 'Track tasks with an interactive checkbox', icon: '☑', keywords: ['todo', 'task', 'check', 'checkbox'] },
  { type: 'bullet_list', title: 'Bulleted List', desc: 'Create a simple bulleted list', icon: '•', keywords: ['bullet', 'list', 'unordered'] },
  { type: 'numbered_list', title: 'Numbered List', desc: 'Create a list with ordered numbers', icon: '1.', keywords: ['number', 'ordered', 'list'] },
  { type: 'toggle', title: 'Toggle List', desc: 'Collapsible toggle list block', icon: '▶', keywords: ['toggle', 'collapse', 'accordion', 'details'] },
  { type: 'quote', title: 'Quote', desc: 'Capture a quote or statement', icon: '”', keywords: ['quote', 'blockquote', 'cite'] },
  { type: 'callout', title: 'Callout', desc: 'Highlight key ideas inside a tinted box', icon: '💡', keywords: ['callout', 'box', 'note', 'alert', 'tip'] },
  { type: 'code', title: 'Code Block', desc: 'Capture code with syntax formatting', icon: '</>', keywords: ['code', 'snippet', 'pre', 'program'] },
  { type: 'math', title: 'Math Equation', desc: 'Typeset equations using LaTeX and KaTeX', icon: '∑', keywords: ['math', 'equation', 'latex', 'katex'] },
  { type: 'diagram', title: 'Flow Diagram', desc: 'Visual flow diagram from simple steps', icon: '◇', keywords: ['diagram', 'flow', 'mermaid', 'chart', 'graph'] },
  { type: 'image', title: 'Image', desc: 'Upload or paste an image with caption', icon: '▣', keywords: ['image', 'img', 'photo', 'picture', 'media'] },
  { type: 'table', title: 'Table', desc: 'Add a clean data grid with rows & columns', icon: '⊞', keywords: ['table', 'grid', 'data', 'matrix'] },
  { type: 'database', title: 'Database Table', desc: 'Interactive local table with status pills', icon: '🗄️', keywords: ['database', 'db', 'records', 'data'] },
  { type: 'database', title: 'Kanban Board', desc: 'Visual taskboard with status swimlanes', icon: '📋', keywords: ['kanban', 'board', 'tasks', 'swimlanes', 'sprint'], defaultProperties: { databaseData: createDefaultDatabase('kanban') } },
  { type: 'paragraph', title: 'Engineering RFC', desc: 'Architecture proposal & tradeoffs template', icon: '📐', keywords: ['rfc', 'engineering', 'spec', 'proposal', 'template'], templateId: 'rfc' },
  { type: 'paragraph', title: 'Daily Taskboard', desc: 'Sprint taskboard with Kanban swimlanes', icon: '📋', keywords: ['taskboard', 'sprint', 'tasks', 'template'], templateId: 'taskboard' },
  { type: 'paragraph', title: 'Meeting Notes', desc: 'Agenda, notes, and action items template', icon: '👥', keywords: ['meeting', 'notes', 'agenda', 'sync', 'template'], templateId: 'meeting' },
  { type: 'paragraph', title: 'Research Tracker', desc: 'Hypotheses, benchmarks, and data template', icon: '🔬', keywords: ['research', 'benchmark', 'tracker', 'template'], templateId: 'research' },
  { type: 'divider', title: 'Divider', desc: 'Visually divide sections with a line', icon: '—', keywords: ['divider', 'line', 'hr', 'separator'] },
];

export class SlashMenu {
  private menuEl: HTMLElement;
  private selectedIndex = 0;
  private currentItems: SlashMenuItem[] = [];
  private onSelectCallback: ((type: BlockType, extra?: { properties?: any; templateId?: string }) => void) | null = null;

  constructor() {
    this.menuEl = document.createElement('div');
    this.menuEl.id = 'slashMenuPopup';
    this.menuEl.className = 'fixed z-50 hidden w-64 max-h-72 overflow-y-auto rounded-xl stylus-panel border p-1.5 text-xs select-none';
    document.body.appendChild(this.menuEl);
  }

  public open(rect: DOMRect, query = '', onSelect: (type: BlockType, extra?: { properties?: any; templateId?: string }) => void): void {
    this.onSelectCallback = onSelect;
    this.filter(query);

    // Position menu below target rect (or flip above if near viewport bottom)
    const menuWidth = 256;
    let top = rect.bottom + 4;
    if (top + 280 > window.innerHeight && rect.top > 280) {
      top = rect.top - 284;
    }
    let left = rect.left;
    if (left + menuWidth > window.innerWidth - 12) {
      left = window.innerWidth - menuWidth - 12;
    }
    left = Math.max(12, left);

    this.menuEl.style.top = `${top}px`;
    this.menuEl.style.left = `${left}px`;
    this.menuEl.classList.remove('hidden');
  }

  public close(): void {
    this.menuEl.classList.add('hidden');
    this.onSelectCallback = null;
  }

  public isOpen(): boolean {
    return !this.menuEl.classList.contains('hidden');
  }

  public filter(query: string): void {
    const q = query.toLowerCase().trim();
    this.currentItems = q
      ? SLASH_COMMANDS.filter((item) =>
          item.title.toLowerCase().includes(q) ||
          item.keywords.some((k) => k.includes(q))
        )
      : SLASH_COMMANDS;

    this.selectedIndex = 0;
    this.render();
  }

  public onKeyDown(e: KeyboardEvent): boolean {
    if (!this.isOpen()) return false;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.selectedIndex = (this.selectedIndex + 1) % Math.max(1, this.currentItems.length);
      this.render();
      return true;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.selectedIndex = (this.selectedIndex - 1 + this.currentItems.length) % Math.max(1, this.currentItems.length);
      this.render();
      return true;
    }

    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      if (this.currentItems[this.selectedIndex]) {
        this.selectItem(this.currentItems[this.selectedIndex]);
      }
      return true;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      this.close();
      return true;
    }

    return false;
  }

  private selectItem(item: SlashMenuItem): void {
    if (this.onSelectCallback) {
      this.onSelectCallback(item.type, {
        properties: item.defaultProperties,
        templateId: item.templateId,
      });
    }
    this.close();
  }

  private render(): void {
    this.menuEl.innerHTML = '';
    if (this.currentItems.length === 0) {
      this.menuEl.innerHTML = '<div class="p-3 text-center text-ink-muted">No commands found</div>';
      return;
    }

    this.currentItems.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = idx === this.selectedIndex;
      btn.className = `w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-colors cursor-pointer ${
        isSelected ? 'bg-black/5 dark:bg-white/10 text-ink-primary dark:text-white' : 'text-ink-secondary dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5'
      }`;

      btn.innerHTML = `
        <span class="w-6 h-6 rounded-lg bg-black/5 dark:bg-white/10 flex items-center justify-center font-mono text-[11px] font-bold text-ruby-core shrink-0">${item.icon}</span>
        <div class="flex-1 min-w-0">
          <div class="font-medium text-xs leading-none">${item.title}</div>
          <div class="text-[10px] text-ink-muted truncate mt-0.5">${item.desc}</div>
        </div>
      `;

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.selectItem(item);
      });

      this.menuEl.appendChild(btn);
    });
  }
}
