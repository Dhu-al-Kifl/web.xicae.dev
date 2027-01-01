import { EditorView } from '@codemirror/view';
import { HighlightStyle } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';

/* ==========================================================================
   1. AURA DARK THEME (Default) — Soft on eyes, rich dark & pastel tokens
   ========================================================================== */
export const auraDarkTheme = EditorView.theme({
  '&': {
    color: '#e6edf3',
    backgroundColor: 'transparent',
    fontFamily: '"JetBrains Mono", SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    fontSize: '13.5px',
    height: '100%'
  },
  '.cm-scroller': {
    overflow: 'auto',
    height: '100%',
    fontFamily: '"JetBrains Mono", SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    lineHeight: '1.65'
  },
  '.cm-content': { caretColor: '#58a6ff', padding: '14px 0' },
  '&.cm-focused .cm-cursor': { borderLeftColor: '#58a6ff', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground, ::selection': { backgroundColor: 'rgba(56, 139, 253, 0.32) !important' },
  '.cm-gutters': { backgroundColor: 'transparent', color: '#6e7681', borderRight: 'none', paddingRight: '12px', paddingLeft: '8px' },
  '.cm-activeLineGutter': { color: '#58a6ff', fontWeight: '600', backgroundColor: 'rgba(56, 139, 253, 0.12)' },
  '.cm-activeLine': { backgroundColor: 'rgba(110, 118, 129, 0.08)' },
  '.cm-foldGutter': { color: '#8b949e' },
  '.cm-matchingBracket, .cm-nonmatchingBracket': { backgroundColor: 'rgba(56, 139, 253, 0.25)', outline: '1px solid #58a6ff' },
  '.cm-searchMatch': { backgroundColor: 'rgba(234, 179, 8, 0.3)', outline: '1px solid #eab308' },
  '.cm-searchMatch.cm-searchMatch-selected': { backgroundColor: 'rgba(234, 179, 8, 0.6)' }
}, { dark: true });

export const auraDarkHighlightStyle = HighlightStyle.define([
  { tag: t.keyword, color: '#ff7b72', fontWeight: '600' },
  { tag: [t.name, t.deleted, t.character, t.propertyName, t.macroName], color: '#e6edf3' },
  { tag: [t.function(t.variableName), t.labelName], color: '#d2a8ff', fontWeight: '500' },
  { tag: [t.color, t.constant(t.name), t.standard(t.name)], color: '#79c0ff' },
  { tag: [t.definition(t.name), t.separator], color: '#c9d1d9' },
  { tag: [t.typeName, t.className, t.annotation, t.modifier, t.self, t.namespace], color: '#ffa657' },
  { tag: t.number, color: '#79c0ff' },
  { tag: [t.operator, t.operatorKeyword, t.url, t.escape, t.regexp, t.link, t.special(t.string)], color: '#79c0ff' },
  { tag: [t.meta, t.comment], color: '#8b949e', fontStyle: 'italic' },
  { tag: t.strong, fontWeight: 'bold' },
  { tag: t.emphasis, fontStyle: 'italic' },
  { tag: t.strikethrough, textDecoration: 'line-through' },
  { tag: t.link, color: '#58a6ff', textDecoration: 'underline' },
  { tag: t.heading, fontWeight: 'bold', color: '#58a6ff' },
  { tag: [t.atom, t.bool, t.special(t.variableName)], color: '#ff7b72' },
  { tag: [t.processingInstruction, t.string, t.inserted], color: '#a5d6ff' },
  { tag: t.invalid, color: '#f85149' }
]);

/* ==========================================================================
   2. TOKYO NIGHT THEME — Indigo neon aesthetic
   ========================================================================== */
export const tokyoNightTheme = EditorView.theme({
  '&': { color: '#a9b1d6', backgroundColor: '#1a1b26', fontFamily: '"JetBrains Mono", monospace', fontSize: '13.5px', height: '100%' },
  '.cm-scroller': { overflow: 'auto', height: '100%', lineHeight: '1.65' },
  '.cm-content': { caretColor: '#c0caf5', padding: '14px 0' },
  '&.cm-focused .cm-cursor': { borderLeftColor: '#7aa2f7', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground, ::selection': { backgroundColor: 'rgba(122, 162, 247, 0.3) !important' },
  '.cm-gutters': { backgroundColor: '#1a1b26', color: '#565f89', borderRight: 'none', paddingRight: '12px' },
  '.cm-activeLineGutter': { color: '#7aa2f7', backgroundColor: 'rgba(122, 162, 247, 0.15)' },
  '.cm-activeLine': { backgroundColor: 'rgba(41, 46, 66, 0.5)' }
}, { dark: true });

export const tokyoNightHighlightStyle = HighlightStyle.define([
  { tag: t.keyword, color: '#bb9af7', fontWeight: '600' },
  { tag: [t.name, t.deleted, t.character, t.propertyName], color: '#c0caf5' },
  { tag: [t.function(t.variableName), t.labelName], color: '#7aa2f7' },
  { tag: [t.constant(t.name), t.standard(t.name)], color: '#ff9e64' },
  { tag: [t.typeName, t.className], color: '#2ac3de' },
  { tag: t.number, color: '#ff9e64' },
  { tag: [t.operator, t.operatorKeyword], color: '#89ddff' },
  { tag: [t.comment, t.meta], color: '#565f89', fontStyle: 'italic' },
  { tag: [t.string, t.inserted], color: '#9ece6a' },
  { tag: [t.atom, t.bool], color: '#ff9e64' }
]);

/* ==========================================================================
   3. ONE DARK PRO — Atom classic
   ========================================================================== */
export const oneDarkTheme = EditorView.theme({
  '&': { color: '#abb2bf', backgroundColor: '#282c34', fontFamily: '"JetBrains Mono", monospace', fontSize: '13.5px', height: '100%' },
  '.cm-scroller': { overflow: 'auto', height: '100%', lineHeight: '1.65' },
  '.cm-content': { caretColor: '#528bff', padding: '14px 0' },
  '&.cm-focused .cm-cursor': { borderLeftColor: '#528bff', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground, ::selection': { backgroundColor: 'rgba(62, 68, 81, 0.8) !important' },
  '.cm-gutters': { backgroundColor: '#282c34', color: '#5c6370', borderRight: 'none', paddingRight: '12px' },
  '.cm-activeLineGutter': { color: '#abb2bf', backgroundColor: 'rgba(255, 255, 255, 0.05)' },
  '.cm-activeLine': { backgroundColor: 'rgba(255, 255, 255, 0.04)' }
}, { dark: true });

export const oneDarkHighlightStyle = HighlightStyle.define([
  { tag: t.keyword, color: '#c678dd', fontWeight: '600' },
  { tag: [t.name, t.propertyName], color: '#abb2bf' },
  { tag: [t.function(t.variableName), t.labelName], color: '#61afef' },
  { tag: [t.constant(t.name), t.number], color: '#d19a66' },
  { tag: [t.typeName, t.className], color: '#e5c07b' },
  { tag: [t.operator, t.operatorKeyword], color: '#56b6c2' },
  { tag: [t.comment, t.meta], color: '#5c6370', fontStyle: 'italic' },
  { tag: [t.string, t.inserted], color: '#98c379' },
  { tag: [t.atom, t.bool], color: '#d19a66' }
]);

/* ==========================================================================
   4. DRACULA THEME — High contrast dark
   ========================================================================== */
export const draculaTheme = EditorView.theme({
  '&': { color: '#f8f8f2', backgroundColor: '#282a36', fontFamily: '"JetBrains Mono", monospace', fontSize: '13.5px', height: '100%' },
  '.cm-scroller': { overflow: 'auto', height: '100%', lineHeight: '1.65' },
  '.cm-content': { caretColor: '#f8f8f2', padding: '14px 0' },
  '&.cm-focused .cm-cursor': { borderLeftColor: '#f8f8f2', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground, ::selection': { backgroundColor: 'rgba(68, 71, 90, 0.8) !important' },
  '.cm-gutters': { backgroundColor: '#282a36', color: '#6272a4', borderRight: 'none', paddingRight: '12px' },
  '.cm-activeLineGutter': { color: '#50fa7b', backgroundColor: 'rgba(255, 255, 255, 0.05)' },
  '.cm-activeLine': { backgroundColor: 'rgba(255, 255, 255, 0.04)' }
}, { dark: true });

export const draculaHighlightStyle = HighlightStyle.define([
  { tag: t.keyword, color: '#ff79c6', fontWeight: '600' },
  { tag: [t.name, t.propertyName], color: '#f8f8f2' },
  { tag: [t.function(t.variableName), t.labelName], color: '#50fa7b' },
  { tag: [t.constant(t.name), t.number], color: '#bd93f9' },
  { tag: [t.typeName, t.className], color: '#8be9fd', fontStyle: 'italic' },
  { tag: [t.operator, t.operatorKeyword], color: '#ff79c6' },
  { tag: [t.comment, t.meta], color: '#6272a4', fontStyle: 'italic' },
  { tag: [t.string, t.inserted], color: '#f1fa8c' },
  { tag: [t.atom, t.bool], color: '#bd93f9' }
]);

/* ==========================================================================
   5. MONOKAI THEME — Vibrant classic Monokai
   ========================================================================== */
export const monokaiTheme = EditorView.theme({
  '&': { color: '#f8f8f2', backgroundColor: '#272822', fontFamily: '"JetBrains Mono", monospace', fontSize: '13.5px', height: '100%' },
  '.cm-scroller': { overflow: 'auto', height: '100%', lineHeight: '1.65' },
  '.cm-content': { caretColor: '#f8f8f0', padding: '14px 0' },
  '&.cm-focused .cm-cursor': { borderLeftColor: '#f8f8f0', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground, ::selection': { backgroundColor: 'rgba(73, 72, 62, 0.8) !important' },
  '.cm-gutters': { backgroundColor: '#272822', color: '#90908a', borderRight: 'none', paddingRight: '12px' },
  '.cm-activeLineGutter': { color: '#a6e22e', backgroundColor: 'rgba(255, 255, 255, 0.05)' },
  '.cm-activeLine': { backgroundColor: 'rgba(255, 255, 255, 0.04)' }
}, { dark: true });

export const monokaiHighlightStyle = HighlightStyle.define([
  { tag: t.keyword, color: '#f92672', fontWeight: '600' },
  { tag: [t.name, t.propertyName], color: '#f8f8f2' },
  { tag: [t.function(t.variableName), t.labelName], color: '#a6e22e' },
  { tag: [t.constant(t.name), t.number], color: '#ae81ff' },
  { tag: [t.typeName, t.className], color: '#66d9ef', fontStyle: 'italic' },
  { tag: [t.operator, t.operatorKeyword], color: '#f92672' },
  { tag: [t.comment, t.meta], color: '#75715e', fontStyle: 'italic' },
  { tag: [t.string, t.inserted], color: '#e6db74' },
  { tag: [t.atom, t.bool], color: '#ae81ff' }
]);

/* ==========================================================================
   6. PAPER LIGHT THEME — Gentle warm paper
   ========================================================================== */
export const paperLightTheme = EditorView.theme({
  '&': { color: '#1f2328', backgroundColor: '#ffffff', fontFamily: '"JetBrains Mono", monospace', fontSize: '13.5px', height: '100%' },
  '.cm-scroller': { overflow: 'auto', height: '100%', lineHeight: '1.65' },
  '.cm-content': { caretColor: '#0969da', padding: '14px 0' },
  '&.cm-focused .cm-cursor': { borderLeftColor: '#0969da', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground, ::selection': { backgroundColor: 'rgba(9, 105, 218, 0.18) !important' },
  '.cm-gutters': { backgroundColor: '#fafbfc', color: '#8c959f', borderRight: '1px solid #e1e4e8', paddingRight: '12px' },
  '.cm-activeLineGutter': { color: '#0969da', fontWeight: '600', backgroundColor: 'rgba(9, 105, 218, 0.08)' },
  '.cm-activeLine': { backgroundColor: 'rgba(234, 238, 242, 0.5)' },
  '.cm-matchingBracket, .cm-nonmatchingBracket': { backgroundColor: 'rgba(9, 105, 218, 0.15)', outline: '1px solid #0969da' }
}, { dark: false });

export const paperLightHighlightStyle = HighlightStyle.define([
  { tag: t.keyword, color: '#cf222e', fontWeight: '600' },
  { tag: [t.name, t.deleted, t.character, t.propertyName], color: '#1f2328' },
  { tag: [t.function(t.variableName), t.labelName], color: '#8250df', fontWeight: '500' },
  { tag: [t.color, t.constant(t.name), t.standard(t.name)], color: '#0550ae' },
  { tag: [t.definition(t.name), t.separator], color: '#24292f' },
  { tag: [t.typeName, t.className], color: '#953800' },
  { tag: t.number, color: '#0550ae' },
  { tag: [t.operator, t.operatorKeyword], color: '#0969da' },
  { tag: [t.meta, t.comment], color: '#6e7781', fontStyle: 'italic' },
  { tag: t.strong, fontWeight: 'bold' },
  { tag: t.emphasis, fontStyle: 'italic' },
  { tag: [t.atom, t.bool], color: '#cf222e' },
  { tag: [t.string, t.inserted], color: '#0a3069' }
]);
