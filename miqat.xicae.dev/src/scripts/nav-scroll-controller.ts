// nav-scroll-controller.ts
// Smooth autohide & reveal animation for Header and Mobile Dock on scroll
// Features: 120fps requestAnimationFrame throttling, threshold guards, top-of-page reset

export function initNavScrollController(): void {
  const header = document.getElementById('main-header');
  const dock = document.getElementById('mobile-nav-dock');

  if (!header && !dock) return;

  let lastScrollY = window.scrollY || 0;
  let ticking = false;
  const HIDE_THRESHOLD = 50; // Minimum scroll down before hiding
  const SCROLL_DELTA = 6;    // Minimum movement to prevent micro-jitter

  function updateNavVisibility() {
    const currentScrollY = Math.max(window.scrollY || 0, 0);
    const diff = currentScrollY - lastScrollY;

    // Always show at top of page
    if (currentScrollY <= 20) {
      if (header) {
        header.style.transform = 'translateY(0)';
        header.style.opacity = '1';
      }
      if (dock) {
        dock.style.transform = 'translateY(0)';
        dock.style.opacity = '1';
      }
      lastScrollY = currentScrollY;
      ticking = false;
      return;
    }

    // Only trigger if delta exceeds jitter threshold
    if (Math.abs(diff) < SCROLL_DELTA) {
      ticking = false;
      return;
    }

    if (diff > 0 && currentScrollY > HIDE_THRESHOLD) {
      if (dock) {
        dock.style.transform = 'translateY(150%)';
        dock.style.opacity = '0';
      }
    } else if (diff < 0) {
      if (header) {
        header.style.transform = 'translateY(0)';
        header.style.opacity = '1';
      }
      if (dock) {
        dock.style.transform = 'translateY(0)';
        dock.style.opacity = '1';
      }
    }

    lastScrollY = currentScrollY;
    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateNavVisibility);
        ticking = true;
      }
    },
    { passive: true }
  );
}
