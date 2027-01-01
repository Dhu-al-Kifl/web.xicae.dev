/**
 * Tool Stack Controller — WebCode IDE
 * Handles deck swipe animations, card stacking physics, and touch gestures.
 * Strictly < 120 lines.
 */

export function initToolStack() {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.tool-stack-card'));
  const pills = Array.from(document.querySelectorAll<HTMLElement>('.tool-pill'));
  const prevBtn = document.getElementById('tool-stack-prev');
  const nextBtn = document.getElementById('tool-stack-next');
  if (!cards.length) return;

  let currentIndex = 0;
  const total = cards.length;

  function renderStack() {
    cards.forEach((card, i) => {
      const diff = (i - currentIndex + total) % total;
      
      if (diff === 0) {
        card.style.transform = 'translateY(0px) scale(1) rotate(0deg)';
        card.style.zIndex = '40';
        card.style.opacity = '1';
        card.style.pointerEvents = 'auto';
      } else if (diff === 1) {
        card.style.transform = 'translateY(14px) scale(0.95) rotate(1.2deg)';
        card.style.zIndex = '30';
        card.style.opacity = '0.85';
        card.style.pointerEvents = 'none';
      } else if (diff === 2) {
        card.style.transform = 'translateY(28px) scale(0.90) rotate(-1.2deg)';
        card.style.zIndex = '20';
        card.style.opacity = '0.65';
        card.style.pointerEvents = 'none';
      } else {
        card.style.transform = 'translateY(42px) scale(0.85) rotate(0.8deg)';
        card.style.zIndex = '10';
        card.style.opacity = '0.45';
        card.style.pointerEvents = 'none';
      }
    });

    pills.forEach((p, idx) => {
      if (idx === currentIndex) {
        p.classList.add('active-pill');
      } else {
        p.classList.remove('active-pill');
      }
    });
  }

  function nextCard() {
    currentIndex = (currentIndex + 1) % total;
    renderStack();
  }

  function prevCard() {
    currentIndex = (currentIndex - 1 + total) % total;
    renderStack();
  }

  nextBtn?.addEventListener('click', nextCard);
  prevBtn?.addEventListener('click', prevCard);

  pills.forEach(p => {
    p.addEventListener('click', () => {
      const target = parseInt(p.getAttribute('data-target') || '0', 10);
      currentIndex = target;
      renderStack();
    });
  });

  // Touch Swipe Support
  let startX = 0;
  let startY = 0;
  const container = document.getElementById('tools');

  container?.addEventListener('touchstart', (e: TouchEvent) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  container?.addEventListener('touchend', (e: TouchEvent) => {
    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;
    const dx = endX - startX;
    const dy = endY - startY;

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) nextCard();
      else prevCard();
    }
  }, { passive: true });

  renderStack();
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initToolStack);
  } else {
    initToolStack();
  }
  document.addEventListener('astro:page-load', initToolStack);
}
