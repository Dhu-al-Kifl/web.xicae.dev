/**
 * Native Web Animations Transition Timeline Controller — WebCode IDE
 * Drives ripple stagger outward & arrival reverse-settle using compositor transforms.
 */

export interface TimelineParams {
  blocks: HTMLElement[];
  cols: number;
  rows: number;
  originCol: number;
  originRow: number;
  onComplete?: () => void;
}

export function killGridAnimations(blocks: HTMLElement[]): void {
  if (!blocks || blocks.length === 0) return;
  for (const el of blocks) {
    el.getAnimations().forEach((a) => a.cancel());
  }
}

function runGridRipple(params: TimelineParams, entering: boolean): void {
  const { blocks, cols, originCol, originRow, onComplete } = params;
  killGridAnimations(blocks);
  if (!blocks.length) {
    onComplete?.();
    return;
  }

  const maxDist = Math.max(1, Math.hypot(cols, params.rows));
  const totalStagger = entering ? 150 : 220;
  const duration = entering ? 150 : 220;
  let remaining = blocks.length;

  blocks.forEach((el, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const dist = Math.hypot(r - originRow, c - originCol);
    const delay = Math.round((dist / maxDist) * totalStagger);

    const anim = el.animate(
      entering
        ? [
            { transform: 'scale(1.02)', opacity: 1 },
            { transform: 'scale(0)', opacity: 0 },
          ]
        : [
            { transform: 'scale(0)', opacity: 0 },
            { transform: 'scale(1.02)', opacity: 1 },
          ],
      { duration, delay, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }
    );
    anim.onfinish = () => {
      if (--remaining === 0) onComplete?.();
    };
  });
}

export function animateGridExit(params: TimelineParams): void {
  runGridRipple(params, false);
}

export function animateGridEntry(params: TimelineParams): void {
  runGridRipple(params, true);
}
