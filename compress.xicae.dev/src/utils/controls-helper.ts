/**
 * UI helpers for mechanical compression controls.
 */
export function activateChoiceButton(
  allButtons: NodeListOf<HTMLButtonElement>,
  activeButton: HTMLButtonElement,
  activeClass: string = 'bg-rose-500/20 text-rose-100 border-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.3)]',
  inactiveClass: string = 'bg-white/[0.03] text-rose-200/70 border-rose-500/15'
): void {
  const activeTokens = activeClass.split(' ');
  const inactiveTokens = inactiveClass.split(' ');

  allButtons.forEach((btn) => {
    btn.classList.remove(...activeTokens);
    btn.classList.add(...inactiveTokens);
  });

  activeButton.classList.remove(...inactiveTokens);
  activeButton.classList.add(...activeTokens);
}

export function getCrfDescription(crf: number): string {
  if (crf <= 18) return 'Near Lossless';
  if (crf <= 22) return 'High Quality';
  if (crf <= 27) return 'Balanced Standard';
  if (crf <= 32) return 'High Compression';
  return 'Extreme Compression';
}

export function bindChoiceGroup(
  buttons: NodeListOf<HTMLButtonElement>,
  attrName: string,
  onSelect: (val: string) => void
): void {
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute(attrName);
      if (!val) return;
      activateChoiceButton(buttons, btn);
      onSelect(val);
    });
  });
}
