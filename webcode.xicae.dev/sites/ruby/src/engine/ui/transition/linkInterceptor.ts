/**
 * Bulletproof Internal Link Interceptor — WebCode IDE
 * Filters modifier keys, non-left clicks, hash anchors, downloads, external tabs.
 * Resolves keyboard or cursor origin coordinates.
 * Strictly < 110 lines.
 */

export type TransitionTriggerHandler = (targetUrl: string, originX: number, originY: number) => void;

function resolveOrigin(e: MouseEvent, link: HTMLAnchorElement): { x: number; y: number } {
  // If clicked via mouse/touch with valid coordinates
  if (typeof e.clientX === 'number' && typeof e.clientY === 'number' && (e.clientX !== 0 || e.clientY !== 0)) {
    return { x: e.clientX, y: e.clientY };
  }

  // Fallback for keyboard events (Enter or programmatic click): use link center
  try {
    const rect = link.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return {
        x: Math.round(rect.left + rect.width / 2),
        y: Math.round(rect.top + rect.height / 2),
      };
    }
  } catch {}

  // Safe default: viewport center
  return {
    x: typeof window !== 'undefined' ? Math.round(window.innerWidth / 2) : 200,
    y: typeof window !== 'undefined' ? Math.round(window.innerHeight / 2) : 200,
  };
}

export function setupLinkInterceptor(onTrigger: TransitionTriggerHandler): () => void {
  if (typeof document === 'undefined') return () => {};

  const clickHandler = (e: MouseEvent) => {
    // 1. Only primary (left) button clicks
    if (e.button !== 0) return;

    // 2. Ignore pre-cancelled events or modifier keys (Ctrl/Cmd/Shift/Alt)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const link = (e.target as HTMLElement).closest('a[href]') as HTMLAnchorElement | null;
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href) return;

    // 3. Ignore anchor-only hash navigation, tel/mailto/javascript protocols
    if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
      return;
    }

    // 4. Ignore target="_blank" and download links
    if (link.target && link.target !== '_self') return;
    if (link.hasAttribute('download')) return;

    // 5. Ignore explicit opt-out
    if (link.closest('[data-no-transition]')) return;

    // 6. Only handle same-origin internal links
    const isInternal = href.startsWith('/') && !href.startsWith('//');
    const isSameOrigin = link.origin === window.location.origin;
    if (!isInternal && !isSameOrigin) return;

    // 7. Ignore same-URL clicks
    if (link.pathname === window.location.pathname && link.search === window.location.search) {
      return;
    }

    e.preventDefault();
    const { x, y } = resolveOrigin(e, link);
    onTrigger(link.href, x, y);
  };

  document.addEventListener('click', clickHandler);
  return () => document.removeEventListener('click', clickHandler);
}
