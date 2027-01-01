import type { Page, Block } from '../../types/workspace';

export function createId(): string {
  return 'b_' + Math.random().toString(36).substring(2, 9);
}

export function getDefaultPages(): Page[] {
  const now = Date.now();

  const welcomeBlocks: Block[] = [
    {
      id: createId(),
      type: 'callout',
      content: 'Your edits save automatically as you write.',
      properties: { icon: '💡', color: '#d97706' },
    },
    {
      id: createId(),
      type: 'paragraph',
      content: 'Stylus is a block editor built for notes, tables, code, and math.',
    },
    {
      id: createId(),
      type: 'heading_2',
      content: 'Quick Keyboard Shortcuts',
    },
    {
      id: createId(),
      type: 'bullet_list',
      content: 'Type <code>/</code> on any blank line to summon the block command menu.',
    },
    {
      id: createId(),
      type: 'bullet_list',
      content: 'Type <code># </code>, <code>## </code>, or <code>### </code> for instant headings.',
    },
    {
      id: createId(),
      type: 'bullet_list',
      content: 'Type <code>- [ ] </code> or <code>[] </code> to start an interactive to-do item.',
    },
    {
      id: createId(),
      type: 'bullet_list',
      content: 'Type <code>> </code> for quotes and <code>---</code> for a clean divider.',
    },
    {
      id: createId(),
      type: 'bullet_list',
      content: 'Press <code>Cmd+K</code> or <code>Ctrl+K</code> anytime to search across all pages.',
    },
    {
      id: createId(),
      type: 'heading_2',
      content: 'Interactive To-Do Checklist',
    },
    {
      id: createId(),
      type: 'todo',
      content: 'Test out the slash menu by pressing enter and typing /',
      properties: { checked: true },
    },
    {
      id: createId(),
      type: 'todo',
      content: 'Create a new nested page in the left sidebar',
      properties: { checked: false },
    },
    {
      id: createId(),
      type: 'todo',
      content: 'Export this document to clean Markdown (.md) or PDF',
      properties: { checked: false },
    },
    {
      id: createId(),
      type: 'heading_2',
      content: 'Mathematical Equations & Code',
    },
    {
      id: createId(),
      type: 'math',
      content: '\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}',
    },
    {
      id: createId(),
      type: 'code',
      content: 'function sumRange(values: number[]): number {\n  return values.reduce((acc, n) => acc + n, 0);\n}',
      properties: { language: 'typescript' },
    },
    {
      id: createId(),
      type: 'heading_2',
      content: 'Lightweight Comparison Grid',
    },
    {
      id: createId(),
      type: 'table',
      content: '',
      properties: {
        tableData: [
          ['Shortcut', 'Action', 'Scope'],
          ['/', 'Command Palette', 'Editor'],
          ['⌘ + B', 'Bold Format', 'Selection'],
          ['⌘ + I', 'Italic Format', 'Selection'],
          ['⌘ + E', 'Code Format', 'Selection'],
        ],
      },
    },
    {
      id: createId(),
      type: 'quote',
      content: 'Simplicity is prerequisite for reliability. — Edsger W. Dijkstra',
    },
  ];

  const subPageBlocks: Block[] = [
    {
      id: createId(),
      type: 'paragraph',
      content: 'This is a nested subpage. Stylus supports infinite page hierarchy.',
    },
    {
      id: createId(),
      type: 'todo',
      content: 'Review product specifications and roadmap',
      properties: { checked: true },
    },
    {
      id: createId(),
      type: 'todo',
      content: 'Draft engineering design document',
      properties: { checked: false },
    },
  ];

  const mainPageId = 'page_welcome';
  const subPageId = 'page_subpage';

  return [
    {
      id: mainPageId,
      parentId: null,
      title: 'Getting Started with Stylus',
      icon: '📝',
      coverColor: 'linear-gradient(135deg, #161310 0%, #09090b 60%, #2a1d12 100%)',
      blocks: welcomeBlocks,
      createdAt: now,
      updatedAt: now,
      isFavorite: true,
    },
    {
      id: subPageId,
      parentId: mainPageId,
      title: 'Project Roadmap',
      icon: '🚀',
      blocks: subPageBlocks,
      createdAt: now,
      updatedAt: now,
      isFavorite: false,
    },
  ];
}
