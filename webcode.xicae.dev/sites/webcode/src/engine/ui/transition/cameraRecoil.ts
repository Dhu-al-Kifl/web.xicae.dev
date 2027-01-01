/**
 * Kinetic Camera Recoil — WebCode IDE
 * Dampened harmonic screen shake using native Web Animations API.
 */

function getTargetElement(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  return document.getElementById('spatial-page-root') || document.body;
}

export function triggerCameraRecoil(): void {
  const target = getTargetElement();
  if (!target) return;

  target.getAnimations().forEach((a) => a.cancel());
  target.animate(
    [
      { transform: 'translate3d(0, 0, 0)' },
      { transform: 'translate3d(2.5px, -1.5px, 0)' },
      { transform: 'translate3d(-1.8px, 1.1px, 0)' },
      { transform: 'translate3d(0.8px, -0.5px, 0)' },
      { transform: 'translate3d(0, 0, 0)' },
    ],
    { duration: 55, easing: 'ease-out' }
  );
}

export function resetCameraRecoil(): void {
  const target = getTargetElement();
  if (target) {
    target.getAnimations().forEach((a) => a.cancel());
    target.style.transform = '';
  }
}
