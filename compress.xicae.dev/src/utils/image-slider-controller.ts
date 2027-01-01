// image-slider-controller.ts - Before/After split inspection slider & zoom
export interface SliderElements {
  compFrame: HTMLElement | null;
  dividerLine: HTMLElement | null;
  beforeWrapper: HTMLElement | null;
  imgBefore: HTMLImageElement | null;
  imgAfter: HTMLImageElement | null;
  resetBtn: HTMLElement | null;
  zoomBtn: HTMLElement | null;
  zoomLabel: HTMLElement | null;
}

export function initComparisonSlider(elements: SliderElements): {
  updatePosition: (percent: number) => void;
  reset: () => void;
} {
  const {
    compFrame,
    dividerLine,
    beforeWrapper,
    imgBefore,
    imgAfter,
    resetBtn,
    zoomBtn,
    zoomLabel
  } = elements;

  let isDragging = false;
  let isZoom1X = false;

  function updatePosition(percent: number) {
    const clamped = Math.max(0, Math.min(100, percent));
    if (dividerLine) dividerLine.style.left = `${clamped}%`;
    if (beforeWrapper) {
      beforeWrapper.style.clipPath = `polygon(0 0, ${clamped}% 0, ${clamped}% 100%, 0 100%)`;
    }
  }

  function handleMove(clientX: number) {
    if (!compFrame) return;
    const rect = compFrame.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    updatePosition(pct);
  }

  if (compFrame) {
    compFrame.addEventListener('pointerdown', (e) => {
      isDragging = true;
      compFrame.setPointerCapture(e.pointerId);
      handleMove(e.clientX);
    });

    compFrame.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      handleMove(e.clientX);
    });

    const stopDrag = (e: PointerEvent) => {
      if (isDragging) {
        isDragging = false;
        try { compFrame.releasePointerCapture(e.pointerId); } catch {}
      }
    };
    compFrame.addEventListener('pointerup', stopDrag);
    compFrame.addEventListener('pointercancel', stopDrag);
  }

  resetBtn?.addEventListener('click', () => updatePosition(50));

  zoomBtn?.addEventListener('click', () => {
    isZoom1X = !isZoom1X;
    if (zoomLabel) zoomLabel.textContent = isZoom1X ? '1:1 Pixels' : 'Fit';
    const fitClass = isZoom1X ? 'object-none scale-100' : 'object-contain';
    const removeClass = isZoom1X ? 'object-contain' : 'object-none scale-100';

    imgBefore?.classList.remove(...removeClass.split(' '));
    imgBefore?.classList.add(...fitClass.split(' '));
    imgAfter?.classList.remove(...removeClass.split(' '));
    imgAfter?.classList.add(...fitClass.split(' '));
  });

  return {
    updatePosition,
    reset: () => updatePosition(50)
  };
}
