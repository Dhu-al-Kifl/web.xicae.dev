/**
 * CodeMirror 6 Master Keymaps Configuration
 * High-productivity IDE keyboard bindings with zero conflict.
 * Strictly < 80 lines.
 */
import { keymap } from '@codemirror/view';
import { 
  defaultKeymap, 
  historyKeymap, 
  indentWithTab,
  toggleComment,
  moveLineUp,
  moveLineDown,
  copyLineUp,
  copyLineDown
} from '@codemirror/commands';
import { foldKeymap } from '@codemirror/language';
import { closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete';
import { 
  searchKeymap, 
  selectNextOccurrence, 
  openSearchPanel, 
  gotoLine 
} from '@codemirror/search';

export function createEditorKeymap(toggleWrap: () => boolean) {
  return keymap.of([
    { key: 'Mod-d', run: selectNextOccurrence, preventDefault: true },
    { key: 'Mod-f', run: openSearchPanel, preventDefault: true },
    { key: 'Mod-g', run: gotoLine, preventDefault: true },
    { key: 'Mod-/', run: toggleComment, preventDefault: true },
    { key: 'Alt-ArrowUp', run: moveLineUp, preventDefault: true },
    { key: 'Alt-ArrowDown', run: moveLineDown, preventDefault: true },
    { key: 'Shift-Alt-ArrowUp', run: copyLineUp, preventDefault: true },
    { key: 'Shift-Alt-ArrowDown', run: copyLineDown, preventDefault: true },
    { key: 'Alt-z', run: () => { toggleWrap(); return true; }, preventDefault: true },
    ...completionKeymap,
    ...closeBracketsKeymap,
    ...defaultKeymap,
    ...searchKeymap,
    ...historyKeymap,
    ...foldKeymap,
    indentWithTab
  ]);
}
