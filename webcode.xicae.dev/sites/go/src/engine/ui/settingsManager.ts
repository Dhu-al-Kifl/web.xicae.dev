/**
 * Settings, Theme & Customize Manager — Unified single-source controller
 */
import { SoundManager } from './SoundManager';
import { getIsDarkTheme } from './themeManager';
import { safeStorage } from '../storage/safeStorage';
import { workbenchStore } from '../state/workbenchStore';
import type { CodeEditorManager, CustomizeOptions } from '../editor/codemirror';

const ACCENT_MAP: Record<string, { hex: string; rgb: string }> = {
  default: { hex: '#818cf8', rgb: '129, 140, 248' },
  emerald: { hex: '#10b981', rgb: '16, 185, 129' },
  amber: { hex: '#f59e0b', rgb: '245, 158, 11' },
  cyan: { hex: '#22d3ee', rgb: '34, 211, 238' },
  rose: { hex: '#fb7185', rgb: '251, 113, 133' }
};

export function readCustomizeOptions(): CustomizeOptions & { accent: string; motion: 'smooth' | 'reduced' } {
  const fontSize = Math.min(22, Math.max(11, parseInt(safeStorage.getItem('webcode_editor_font_size') || '13', 10) || 13));
  const tabSize = safeStorage.getItem('webcode_tab_size') === '2' ? 2 : 4;
  const wordWrap = safeStorage.getItem('webcode_word_wrap') !== 'false';
  const lineNumbers = safeStorage.getItem('webcode_line_numbers') !== 'false';
  const foldGutter = safeStorage.getItem('webcode_fold_gutter') !== 'false';
  const activeLine = safeStorage.getItem('webcode_active_line') !== 'false';
  const autoBrackets = safeStorage.getItem('webcode_auto_brackets') !== 'false';
  const themeId = safeStorage.getItem('webcode_editor_theme') || 'aura-dark';
  const accent = safeStorage.getItem('webcode_ui_accent') || 'default';
  const motion = safeStorage.getItem('webcode_motion') === 'reduced' ? 'reduced' : 'smooth';
  return {
    fontSize,
    tabSize,
    wordWrap,
    lineNumbers,
    foldGutter,
    activeLine,
    autoBrackets,
    themeId,
    isDark: themeId === 'paper-light' ? false : getIsDarkTheme(),
    accent,
    motion
  };
}

export function applyDomCustomization() {
  const opts = readCustomizeOptions();
  const root = document.documentElement;
  if (opts.motion === 'reduced') root.dataset.motion = 'reduced';
  else delete root.dataset.motion;

  const accentSpec = ACCENT_MAP[opts.accent];
  if (opts.accent && opts.accent !== 'default' && accentSpec) {
    root.dataset.accent = opts.accent;
    root.style.setProperty('--ui-accent', accentSpec.hex);
    root.style.setProperty('--stack-accent-rgb', accentSpec.rgb);
  } else {
    delete root.dataset.accent;
    root.style.removeProperty('--ui-accent');
    root.style.removeProperty('--stack-accent-rgb');
  }

  root.dataset.wordWrap = opts.wordWrap ? 'true' : 'false';
  root.dataset.lineNumbers = opts.lineNumbers ? 'true' : 'false';

  const nbContainer = document.getElementById('notebook-cells-container');
  if (nbContainer && opts.fontSize) {
    nbContainer.style.setProperty('--cell-font-size', `${opts.fontSize}px`);
  }
  const nbVal = document.getElementById('nb-font-val');
  if (nbVal && opts.fontSize) nbVal.textContent = `${opts.fontSize}px`;
  const custVal = document.getElementById('customize-font-val');
  if (custVal && opts.fontSize) custVal.textContent = `${opts.fontSize}px`;

  window.dispatchEvent(new CustomEvent('webcode:customize-updated', { detail: opts }));
  return opts;
}

export function setupSettings(
  getEditor: () => CodeEditorManager | null,
  getEditorSplit: () => CodeEditorManager | null
) {
  const syncAllEditors = () => {
    const opts = applyDomCustomization();
    getEditor()?.applyCustomizeOptions(opts);
    getEditorSplit()?.applyCustomizeOptions(opts);
  };

  syncAllEditors();

  // 1. OLED Pure Black (Settings Panel)
  const oledToggle = document.getElementById('settings-oled-toggle');
  const oledKnob = document.getElementById('oled-toggle-knob');
  let isOled = safeStorage.getItem('webcode_oled_mode') === 'true';

  const renderOled = (active: boolean) => {
    if (active) {
      document.documentElement.dataset.oled = 'true';
      document.documentElement.classList.add('oled-mode');
      oledToggle?.classList.remove('bg-white/10');
      oledToggle?.classList.add('bg-emerald-500/80');
      oledKnob?.classList.remove('translate-x-0');
      oledKnob?.classList.add('translate-x-5');
    } else {
      delete document.documentElement.dataset.oled;
      document.documentElement.classList.remove('oled-mode');
      oledToggle?.classList.remove('bg-emerald-500/80');
      oledToggle?.classList.add('bg-white/10');
      oledKnob?.classList.remove('translate-x-5');
      oledKnob?.classList.add('translate-x-0');
    }
  };
  renderOled(isOled);
  oledToggle?.addEventListener('click', () => {
    isOled = !isOled;
    safeStorage.setItem('webcode_oled_mode', isOled ? 'true' : 'false');
    renderOled(isOled);
    SoundManager.playPop();
  });

  // 2. Audio Feedback Toggle (Settings Panel)
  const soundToggle = document.getElementById('settings-sound-toggle');
  const soundKnob = document.getElementById('sound-toggle-knob');
  let soundOn = safeStorage.getItem('webcode_sound_enabled') !== 'false';
  const renderSound = (on: boolean) => {
    if (on) {
      soundToggle?.classList.remove('bg-white/20');
      soundToggle?.classList.add('bg-emerald-500/80');
      soundKnob?.classList.remove('translate-x-0');
      soundKnob?.classList.add('translate-x-5');
    } else {
      soundToggle?.classList.remove('bg-emerald-500/80');
      soundToggle?.classList.add('bg-white/20');
      soundKnob?.classList.remove('translate-x-5');
      soundKnob?.classList.add('translate-x-0');
    }
  };
  renderSound(soundOn);
  soundToggle?.addEventListener('click', () => {
    soundOn = !soundOn;
    safeStorage.setItem('webcode_sound_enabled', soundOn ? 'true' : 'false');
    renderSound(soundOn);
    try { (window as any).__webcode_sound_disabled = !soundOn; } catch {}
  });

  // 3. Tab Size
  const tabSizeSelect = document.getElementById('settings-tab-size') as HTMLSelectElement | null;
  const spacesLabel = document.getElementById('status-spaces-label');
  const tabBtns = document.querySelectorAll('.tab-size-btn');
  const highlightTabBtn = (val: string) => {
    tabBtns.forEach(btn => {
      const t = btn.getAttribute('data-tab');
      btn.classList.toggle('border-emerald-500/50', t === val);
      btn.classList.toggle('bg-emerald-500/20', t === val);
      btn.classList.toggle('text-white', t === val);
      btn.classList.toggle('font-bold', t === val);
      btn.classList.toggle('border-white/10', t !== val);
      btn.classList.toggle('bg-white/5', t !== val);
    });
  };
  const setTabSize = (val: string) => {
    safeStorage.setItem('webcode_tab_size', val);
    if (tabSizeSelect) tabSizeSelect.value = val;
    if (spacesLabel) spacesLabel.textContent = `Spaces: ${val}`;
    highlightTabBtn(val);
    syncAllEditors();
  };
  setTabSize(safeStorage.getItem('webcode_tab_size') || '4');
  tabSizeSelect?.addEventListener('change', () => {
    setTabSize(tabSizeSelect.value);
    SoundManager.playPop();
  });
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-tab');
      if (t) { setTabSize(t); SoundManager.playPop(); }
    });
  });

  // 4. Theme Panel: Moon Atmosphere + Workspace Stage Mode
  const phaseBtns = document.querySelectorAll('.theme-phase-btn');
  const phasePill = document.getElementById('active-theme-pill');
  const applySeason = (season: string) => {
    phaseBtns.forEach(btn => {
      const s = btn.getAttribute('data-theme');
      btn.classList.toggle('border-white/50', s === season);
      btn.classList.toggle('bg-white/20', s === season);
      btn.classList.toggle('text-white', s === season);
      btn.classList.toggle('font-bold', s === season);
    });
    if (phasePill) phasePill.textContent = season.toUpperCase();
    document.documentElement.dataset.season = season;
    safeStorage.setItem('webcode_season', season);
  };
  applySeason(safeStorage.getItem('webcode_season') || 'full');
  phaseBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const s = btn.getAttribute('data-theme');
      if (s) { applySeason(s); SoundManager.playPop(); }
    });
  });

  // 5. Customize Panel: Font Size
  const highlightFontPreset = (sz: number) => {
    document.querySelectorAll('.customize-font-preset').forEach((btn) => {
      const f = parseInt(btn.getAttribute('data-font') || '0', 10);
      btn.classList.toggle('border-emerald-500/50', f === sz);
      btn.classList.toggle('bg-emerald-500/20', f === sz);
      btn.classList.toggle('text-white', f === sz);
    });
  };
  const updateFontSize = (nextSize: number) => {
    const clamped = Math.min(22, Math.max(11, nextSize));
    safeStorage.setItem('webcode_editor_font_size', String(clamped));
    syncAllEditors();
    highlightFontPreset(clamped);
    SoundManager.playPop();
  };
  highlightFontPreset(readCustomizeOptions().fontSize || 13);
  document.getElementById('customize-font-dec')?.addEventListener('click', () => updateFontSize((readCustomizeOptions().fontSize || 13) - 1));
  document.getElementById('customize-font-inc')?.addEventListener('click', () => updateFontSize((readCustomizeOptions().fontSize || 13) + 1));
  document.querySelectorAll('.customize-font-preset').forEach((btn) => {
    btn.addEventListener('click', () => updateFontSize(parseInt(btn.getAttribute('data-font') || '13', 10)));
  });

  // 6. Customize Panel: Syntax Theme (+ Command Palette event)
  const syntaxLabel = document.getElementById('customize-syntax-label');
  const highlightSyntaxBtn = (id: string) => {
    if (syntaxLabel) syntaxLabel.textContent = id;
    document.querySelectorAll('.customize-syntax-btn').forEach((btn) => {
      const sid = btn.getAttribute('data-syntax');
      btn.classList.toggle('border-emerald-500/60', sid === id);
      btn.classList.toggle('bg-emerald-500/15', sid === id);
      btn.classList.toggle('text-white', sid === id);
    });
  };
  const setSyntaxTheme = (sid: string) => {
    safeStorage.setItem('webcode_editor_theme', sid);
    highlightSyntaxBtn(sid);
    syncAllEditors();
  };
  setSyntaxTheme(readCustomizeOptions().themeId || 'aura-dark');
  document.querySelectorAll('.customize-syntax-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.getAttribute('data-syntax');
      if (sid) { setSyntaxTheme(sid); SoundManager.playPop(); }
    });
  });
  window.addEventListener('webcode:set-theme', (e: any) => {
    if (e.detail?.themeId) setSyntaxTheme(e.detail.themeId);
  });

  // 7. Customize Panel: UI Accent & Checkboxes
  const highlightAccentBtn = (acc: string) => {
    document.querySelectorAll('.customize-accent-btn').forEach((btn) => {
      const aid = btn.getAttribute('data-accent');
      btn.classList.toggle('border-white', aid === acc);
      btn.classList.toggle('scale-110', aid === acc);
      btn.classList.toggle('border-transparent', aid !== acc);
    });
  };
  highlightAccentBtn(readCustomizeOptions().accent || 'default');
  document.querySelectorAll('.customize-accent-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const aid = btn.getAttribute('data-accent') || 'default';
      safeStorage.setItem('webcode_ui_accent', aid);
      highlightAccentBtn(aid);
      syncAllEditors();
      SoundManager.playPop();
    });
  });

  const initial = readCustomizeOptions();
  const bindToggle = (id: string, key: string, currentVal: boolean) => {
    const el = document.getElementById(id) as HTMLInputElement | null;
    if (!el) return;
    el.checked = currentVal;
    el.addEventListener('change', () => {
      safeStorage.setItem(key, el.checked ? 'true' : 'false');
      syncAllEditors();
      SoundManager.playPop();
    });
  };
  bindToggle('customize-toggle-wrap', 'webcode_word_wrap', initial.wordWrap !== false);
  bindToggle('customize-toggle-linenumbers', 'webcode_line_numbers', initial.lineNumbers !== false);
  bindToggle('customize-toggle-fold', 'webcode_fold_gutter', initial.foldGutter !== false);
  bindToggle('customize-toggle-activeline', 'webcode_active_line', initial.activeLine !== false);
  bindToggle('customize-toggle-brackets', 'webcode_auto_brackets', initial.autoBrackets !== false);

  const motionEl = document.getElementById('customize-toggle-motion') as HTMLInputElement | null;
  if (motionEl) {
    motionEl.checked = initial.motion !== 'reduced';
    motionEl.addEventListener('change', () => {
      safeStorage.setItem('webcode_motion', motionEl.checked ? 'smooth' : 'reduced');
      syncAllEditors();
      SoundManager.playPop();
    });
  }
}
