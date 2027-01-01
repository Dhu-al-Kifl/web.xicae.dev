/**
 * Theme Manager — Dark/Light mode switching and persistence (< 40 lines)
 */
import { safeStorage } from '../storage/safeStorage';

export function getIsDarkTheme(): boolean {
  return document.documentElement.classList.contains('dark');
}

export function updateThemeToggleIcons(isDark: boolean) {
  const topIcon = document.getElementById('theme-toggle-icon');
  const activityIcon = document.getElementById('activity-theme-icon');
  if (topIcon) topIcon.textContent = isDark ? '☀️' : '🌙';
  if (activityIcon) activityIcon.textContent = isDark ? '☀️' : '🌙';
}

export function applyTheme(isDark: boolean, onThemeChanged?: (isDark: boolean, themeId: string) => void) {
  if (isDark) {
    document.documentElement.classList.add('dark');
    try { document.cookie = 'webcode_theme=dark; path=/; max-age=31536000; SameSite=Lax'; } catch {}
    safeStorage.setItem('webcode_theme', 'dark');
  } else {
    document.documentElement.classList.remove('dark');
    try { document.cookie = 'webcode_theme=light; path=/; max-age=31536000; SameSite=Lax'; } catch {}
    safeStorage.setItem('webcode_theme', 'light');
  }
  updateThemeToggleIcons(isDark);
  const currentThemeId = safeStorage.getItem('webcode_editor_theme') || 'aura-dark';
  onThemeChanged?.(isDark, currentThemeId);
}

export function toggleTheme(onThemeChanged?: (isDark: boolean, themeId: string) => void) {
  applyTheme(!getIsDarkTheme(), onThemeChanged);
}
