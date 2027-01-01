import type { Block, BlockType } from '../../types/workspace';

export interface KeyboardContext {
  activeBlock: Block;
  activeElement: HTMLElement;
  blocks: Block[];
  onUpdateBlock: (blockId: string, changes: Partial<Block>) => void;
  onInsertBlockBelow: (currentBlockId: string, type?: BlockType) => void;
  onDeleteBlock: (blockId: string, focusPrev?: boolean) => void;
  onOpenSlashMenu: (rect: DOMRect, query: string) => void;
  onCloseSlashMenu: () => void;
}

export function handleBlockKeyDown(e: KeyboardEvent, ctx: KeyboardContext): boolean {
  const { activeBlock, activeElement, onUpdateBlock, onInsertBlockBelow, onDeleteBlock, onOpenSlashMenu, onCloseSlashMenu } = ctx;

  if (activeBlock.type === 'database' || activeBlock.type === 'table') {
    return false;
  }

  const content = activeElement.textContent || '';

  // 1. Enter Key
  if (e.key === 'Enter' && !e.shiftKey) {
    if (activeBlock.type === 'code' || activeElement.classList.contains('toggle-content')) {
      return false; // Allow standard multiline text inside code blocks and toggle contents
    }

    e.preventDefault();

    // If currently an empty list item, Enter converts it back to paragraph
    if ((activeBlock.type === 'bullet_list' || activeBlock.type === 'numbered_list' || activeBlock.type === 'todo') && content.trim() === '') {
      onUpdateBlock(activeBlock.id, { type: 'paragraph' });
      return true;
    }

    // Inherit list types on enter
    let nextType: BlockType = 'paragraph';
    if (activeBlock.type === 'bullet_list') nextType = 'bullet_list';
    else if (activeBlock.type === 'numbered_list') nextType = 'numbered_list';
    else if (activeBlock.type === 'todo') nextType = 'todo';

    onInsertBlockBelow(activeBlock.id, nextType);
    onCloseSlashMenu();
    return true;
  }

  // 2. Backspace Key
  if (e.key === 'Backspace') {
    const sel = window.getSelection();
    const isAtStart = sel && sel.focusOffset === 0 && sel.anchorOffset === 0;

    if (content === '' || (isAtStart && content.trim() === '')) {
      e.preventDefault();
      if (activeBlock.type !== 'paragraph') {
        // Reset to standard paragraph
        onUpdateBlock(activeBlock.id, { type: 'paragraph' });
      } else {
        // Delete block and focus previous
        onDeleteBlock(activeBlock.id, true);
      }
      onCloseSlashMenu();
      return true;
    }
  }

  // 3. Slash Command Triggering on Input
  return false;
}

export function checkMarkdownTriggers(
  content: string,
  currentType: BlockType
): { newType: BlockType; newContent: string } | null {
  if (currentType === 'code' || currentType === 'math' || currentType === 'table' || (currentType as string) === 'database') {
    return null;
  }

  // Heading 1: '# '
  if (content.startsWith('# ')) {
    return { newType: 'heading_1', newContent: content.slice(2) };
  }
  // Heading 2: '## '
  if (content.startsWith('## ')) {
    return { newType: 'heading_2', newContent: content.slice(3) };
  }
  // Heading 3: '### '
  if (content.startsWith('### ')) {
    return { newType: 'heading_3', newContent: content.slice(4) };
  }
  // Todo: '[] ' or '- [ ] '
  if (content.startsWith('- [ ] ') || content.startsWith('[] ')) {
    const sliceLen = content.startsWith('- [ ] ') ? 6 : 3;
    return { newType: 'todo', newContent: content.slice(sliceLen) };
  }
  // Bullet List: '- ' or '* '
  if (content.startsWith('- ') || content.startsWith('* ')) {
    return { newType: 'bullet_list', newContent: content.slice(2) };
  }
  // Numbered List: '1. '
  if (/^\d+\.\s/.test(content)) {
    return { newType: 'numbered_list', newContent: content.replace(/^\d+\.\s/, '') };
  }
  // Toggle List: '>  ' (greater-than followed by two spaces) or '>> '
  if (content.startsWith('>  ') || content.startsWith('>> ')) {
    const sliceLen = content.startsWith('>  ') ? 3 : 3;
    return { newType: 'toggle', newContent: content.slice(sliceLen) };
  }
  // Quote: '> '
  if (content.startsWith('> ')) {
    return { newType: 'quote', newContent: content.slice(2) };
  }
  // Divider: '---'
  if (content.trim() === '---') {
    return { newType: 'divider', newContent: '' };
  }
  // Math: '$$'
  if (content.trim() === '$$') {
    return { newType: 'math', newContent: 'E = mc^2' };
  }
  // Code: '```'
  if (content.trim() === '```') {
    return { newType: 'code', newContent: '// Your code here' };
  }

  return null;
}
