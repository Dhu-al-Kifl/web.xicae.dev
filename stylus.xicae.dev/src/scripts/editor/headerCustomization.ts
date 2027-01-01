export const EMOJI_CATEGORIES = {
  Writing: ['📝', '✍️', '📄', '📑', '🖋️', '📜', '📖', '📚', '📰', '🏷️', '📌', '📎', '✏️', '📐', '🔍'],
  Tech: ['💻', '🖥️', '⚡', '⚙️', '🚀', '🛡️', '🌐', '🛰️', '🔬', '🧪', '📡', '💾', '⌨️', '🔌', '📦'],
  Productivity: ['📋', '🎯', '✅', '⏳', '⏱️', '📊', '📈', '🗓️', '💡', '🗂️', '📁', '📂', '🗄️', '🔔', '🏆'],
  Accents: ['✨', '🌟', '🎨', '🔮', '☕', '🌿', '🌊', '🌲', '🏔️', '🪐', '🌙', '☀️', '💎', '🕊️', '🎯'],
};

export const COVER_PRESETS = [
  { id: 'slate', label: 'Slate Dark', gradient: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' },
  { id: 'ocean', label: 'Deep Ocean', gradient: 'linear-gradient(135deg, #0f2744 0%, #001026 100%)' },
  { id: 'ruby', label: 'Ruby Core', gradient: 'linear-gradient(135deg, #4c0519 0%, #1c0008 100%)' },
  { id: 'emerald', label: 'Emerald Forest', gradient: 'linear-gradient(135deg, #064e3b 0%, #022c22 100%)' },
  { id: 'amber', label: 'Amber Dusk', gradient: 'linear-gradient(135deg, #451a03 0%, #1c0901 100%)' },
];

export const FONT_PRESETS = [
  { id: 'sans', label: 'Sans' },
  { id: 'serif', label: 'Serif' },
  { id: 'mono', label: 'Mono' },
] as const;

export function applyPageTypography(articleEl: HTMLElement, font: 'sans' | 'serif' | 'mono' = 'sans'): void {
  articleEl.classList.remove('font-sans', 'font-serif', 'font-mono');
  articleEl.classList.add(`font-${font}`);
}

export function updateCoverAndIconPosition(
  bannerEl: HTMLElement,
  iconBtn: HTMLElement,
  coverGradient?: string | null,
  addCoverBtn?: HTMLElement | null
): void {
  const addBtn = addCoverBtn || document.getElementById('addCoverBtn');
  if (coverGradient) {
    bannerEl.style.background = coverGradient;
    bannerEl.classList.remove('hidden');
    iconBtn.classList.add('-mt-8', 'sm:-mt-10', 'border-4', 'border-paper-light', 'dark:border-[#121316]', 'shadow-md', 'bg-white', 'dark:bg-[#16171d]');
    if (addBtn) addBtn.classList.add('hidden');
  } else {
    bannerEl.classList.add('hidden');
    iconBtn.classList.remove('-mt-8', 'sm:-mt-10', 'border-4', 'border-paper-light', 'dark:border-[#121316]', 'shadow-md', 'bg-white', 'dark:bg-[#16171d]');
    if (addBtn) addBtn.classList.remove('hidden');
  }
}

let activePopover: HTMLElement | null = null;
let activeCleanup: (() => void) | null = null;

export function closeActivePopover(): void {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
  if (activePopover) {
    activePopover.remove();
    activePopover = null;
  }
}

export function openEmojiPicker(
  triggerEl: HTMLElement,
  onSelect: (emoji: string) => void
): void {
  closeActivePopover();

  const popover = document.createElement('div');
  popover.id = 'emojiPickerPopover';
  popover.className = 'fixed z-50 w-72 rounded-xl stylus-panel border p-3 select-none';

  const rect = triggerEl.getBoundingClientRect();
  const popoverWidth = 288;
  let top = rect.bottom + 6;
  if (top + 280 > window.innerHeight && rect.top > 280) {
    top = rect.top - 286;
  }
  let left = rect.left;
  if (left + popoverWidth > window.innerWidth - 12) {
    left = window.innerWidth - popoverWidth - 12;
  }
  left = Math.max(12, left);

  popover.style.top = `${top}px`;
  popover.style.left = `${left}px`;

  const topBar = document.createElement('div');
  topBar.className = 'flex items-center justify-between pb-2 mb-2 border-b border-black/10 dark:border-white/10 text-xs';
  topBar.innerHTML = `
    <button type="button" class="random-btn px-2 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-ink-secondary dark:text-gray-300">🎲 Random</button>
    <button type="button" class="remove-btn px-2 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-ink-muted hover:text-red-500">Remove</button>
  `;
  popover.appendChild(topBar);

  const allEmojis = Object.values(EMOJI_CATEGORIES).flat();

  topBar.querySelector('.random-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const rnd = allEmojis[Math.floor(Math.random() * allEmojis.length)];
    onSelect(rnd);
    closeActivePopover();
  });

  topBar.querySelector('.remove-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    onSelect('');
    closeActivePopover();
  });

  const list = document.createElement('div');
  list.className = 'space-y-2 max-h-56 overflow-y-auto pr-1';

  Object.entries(EMOJI_CATEGORIES).forEach(([cat, emojis]) => {
    const section = document.createElement('div');
    const header = document.createElement('div');
    header.className = 'text-[10px] font-mono uppercase tracking-wider text-ink-muted mb-1';
    header.textContent = cat;
    section.appendChild(header);

    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-5 gap-1 text-center';

    emojis.forEach((emoji) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-9 h-9 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-lg flex items-center justify-center transition-transform hover:scale-110';
      btn.textContent = emoji;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelect(emoji);
        closeActivePopover();
      });
      grid.appendChild(btn);
    });

    section.appendChild(grid);
    list.appendChild(section);
  });

  popover.appendChild(list);
  document.body.appendChild(popover);
  activePopover = popover;

  const onClickOutside = (e: MouseEvent) => {
    if (popover && !popover.contains(e.target as Node) && e.target !== triggerEl) {
      closeActivePopover();
    }
  };
  setTimeout(() => {
    document.addEventListener('click', onClickOutside);
    activeCleanup = () => document.removeEventListener('click', onClickOutside);
  }, 10);
}

export function openCoverPicker(
  triggerEl: HTMLElement,
  onSelect: (gradient: string | null) => void
): void {
  closeActivePopover();

  const popover = document.createElement('div');
  popover.id = 'coverPickerPopover';
  popover.className = 'fixed z-50 w-64 rounded-xl stylus-panel border p-3 select-none';

  const rect = triggerEl.getBoundingClientRect();
  const popoverWidth = 256;
  let top = rect.bottom + 6;
  if (top + 260 > window.innerHeight && rect.top > 260) {
    top = rect.top - 266;
  }
  let left = rect.left;
  if (left + popoverWidth > window.innerWidth - 12) {
    left = window.innerWidth - popoverWidth - 12;
  }
  left = Math.max(12, left);

  popover.style.top = `${top}px`;
  popover.style.left = `${left}px`;

  const title = document.createElement('div');
  title.className = 'text-xs font-semibold text-ink-primary dark:text-white mb-2 flex items-center justify-between';
  title.innerHTML = `<span>Cover Banner</span><button type="button" class="remove-cover text-xs text-ink-muted hover:text-red-500">Remove</button>`;
  popover.appendChild(title);

  title.querySelector('.remove-cover')?.addEventListener('click', (e) => {
    e.stopPropagation();
    onSelect(null);
    closeActivePopover();
  });

  const list = document.createElement('div');
  list.className = 'space-y-1.5';

  COVER_PRESETS.forEach((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'w-full flex items-center gap-2.5 p-2 rounded-xl border border-black/5 dark:border-white/5 hover:border-black/20 text-left transition-all';
    btn.innerHTML = `
      <div class="w-6 h-6 rounded-lg shrink-0 shadow-xs" style="background: ${preset.gradient}"></div>
      <span class="text-xs font-medium text-ink-primary dark:text-white">${preset.label}</span>
    `;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onSelect(preset.gradient);
      closeActivePopover();
    });
    list.appendChild(btn);
  });

  popover.appendChild(list);
  document.body.appendChild(popover);
  activePopover = popover;

  const onClickOutside = (e: MouseEvent) => {
    if (popover && !popover.contains(e.target as Node) && e.target !== triggerEl) {
      closeActivePopover();
    }
  };
  setTimeout(() => {
    document.addEventListener('click', onClickOutside);
    activeCleanup = () => document.removeEventListener('click', onClickOutside);
  }, 10);
}
