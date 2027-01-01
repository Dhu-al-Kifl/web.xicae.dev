import type { Extension } from '@codemirror/state';
import { syntaxHighlighting, defaultHighlightStyle } from '@codemirror/language';
import {
  auraDarkTheme,
  auraDarkHighlightStyle,
  tokyoNightTheme,
  tokyoNightHighlightStyle,
  oneDarkTheme,
  oneDarkHighlightStyle,
  draculaTheme,
  draculaHighlightStyle,
  monokaiTheme,
  monokaiHighlightStyle,
  paperLightTheme,
  paperLightHighlightStyle
} from './themePalette';

export {
  auraDarkTheme,
  auraDarkHighlightStyle,
  tokyoNightTheme,
  tokyoNightHighlightStyle,
  oneDarkTheme,
  oneDarkHighlightStyle,
  draculaTheme,
  draculaHighlightStyle,
  monokaiTheme,
  monokaiHighlightStyle,
  paperLightTheme,
  paperLightHighlightStyle
};

export interface EditorThemeOption {
  id: string;
  name: string;
  isDark: boolean;
  bgPreview: string;
  accentPreview: string;
}

export const AVAILABLE_THEMES: EditorThemeOption[] = [
  { id: 'aura-dark', name: 'Aura Dark (Signature)', isDark: true, bgPreview: '#0d1117', accentPreview: '#58a6ff' },
  { id: 'tokyo-night', name: 'Tokyo Night', isDark: true, bgPreview: '#1a1b26', accentPreview: '#7aa2f7' },
  { id: 'one-dark', name: 'One Dark Pro', isDark: true, bgPreview: '#282c34', accentPreview: '#61afef' },
  { id: 'dracula', name: 'Dracula Gothic', isDark: true, bgPreview: '#282a36', accentPreview: '#bd93f9' },
  { id: 'monokai', name: 'Monokai Vibrant', isDark: true, bgPreview: '#272822', accentPreview: '#a6e22e' },
  { id: 'github-dark', name: 'GitHub Dark', isDark: true, bgPreview: '#0d1117', accentPreview: '#2f81f7' },
  { id: 'paper-light', name: 'Paper Light (Clean)', isDark: false, bgPreview: '#ffffff', accentPreview: '#0969da' }
];

/**
 * Get the configured theme extension
 */
export function getEditorThemeExtension(isDark: boolean = true, themeId?: string): Extension {
  const fallback = syntaxHighlighting(defaultHighlightStyle, { fallback: true });

  if (!isDark) {
    return [paperLightTheme, syntaxHighlighting(paperLightHighlightStyle), fallback];
  }

  let storedTheme: string | null = null;
  try {
    storedTheme = window.localStorage.getItem('webcode_editor_theme');
  } catch {}

  const selectedId = themeId || storedTheme || 'aura-dark';

  switch (selectedId) {
    case 'tokyo-night':
      return [tokyoNightTheme, syntaxHighlighting(tokyoNightHighlightStyle), fallback];
    case 'one-dark':
      return [oneDarkTheme, syntaxHighlighting(oneDarkHighlightStyle), fallback];
    case 'dracula':
      return [draculaTheme, syntaxHighlighting(draculaHighlightStyle), fallback];
    case 'monokai':
      return [monokaiTheme, syntaxHighlighting(monokaiHighlightStyle), fallback];
    case 'paper-light':
      return [paperLightTheme, syntaxHighlighting(paperLightHighlightStyle), fallback];
    case 'aura-dark':
    case 'github-dark':
    default:
      return [auraDarkTheme, syntaxHighlighting(auraDarkHighlightStyle), fallback];
  }
}

export const xicaeEditorExtension: Extension = getEditorThemeExtension(true);
