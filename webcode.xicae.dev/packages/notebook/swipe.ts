// A gesture belongs to the editor until a new swipe starts at a scroll boundary.
export function bindSwipe(stage: HTMLElement, step: (delta: number) => void, expanded: () => boolean) {
  let start: {x:number; y:number; time:number; up:boolean; down:boolean; row:HTMLElement} | null = null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function reset() {
    if (start) start.row.style.removeProperty('transform');
    start = null;
  }
  stage.addEventListener('touchstart', e => {
    reset();
    const el = e.target as HTMLElement;
    const row = el.closest<HTMLElement>('.is-open');
    if (!row || !expanded() || e.touches.length !== 1 || el.closest('.nb-options,select,input,button:not(.nb-summary)')) return;
    const area = el.closest<HTMLTextAreaElement>('textarea');
    if (area && area.selectionStart !== area.selectionEnd) return;
    const scroller = area || el.closest<HTMLElement>('.cell-output-wrapper');
    const {clientX:x,clientY:y} = e.touches[0];
    start = {x,y,row,time:e.timeStamp,
      up: !scroller || scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2,
      down: !scroller || scroller.scrollTop <= 1};
  }, {passive:true});
  stage.addEventListener('touchmove', e => {
    if (!start) return;
    if (e.touches.length !== 1 || !e.cancelable) return reset();
    const dx = e.touches[0].clientX-start.x, dy=e.touches[0].clientY-start.y;
    if (Math.abs(dx)+Math.abs(dy)<5) return;
    if (Math.abs(dy)<Math.abs(dx)*1.35 || !(dy<0 ? start.up : start.down)) return reset();
    e.preventDefault();
    if (!reduced.matches && document.documentElement.dataset.motion !== "reduced") start.row.style.transform = 'translateY('+Math.min(90,Math.max(-90,dy*.38))+'px)';
  }, {passive:false});
  stage.addEventListener('touchcancel', reset);
  stage.addEventListener('touchend', e => {
    if (!start) return;
    const dy=e.changedTouches[0].clientY-start.y, dx=e.changedTouches[0].clientX-start.x;
    const allowed = (dy<0 ? start.up : start.down) && e.timeStamp-start.time < 900;
    const previous = start.row;
    reset();
    if (!allowed || Math.abs(dy)<48 || Math.abs(dy)<Math.abs(dx)*1.35) return;
    if (e.cancelable) e.preventDefault();
    step(dy<0 ? 1 : -1);
    const next=stage.querySelector<HTMLElement>('.is-open');
    if (!reduced.matches && document.documentElement.dataset.motion !== "reduced" && next && next !== previous) {
      const sign = dy < 0 ? 1 : -1;
      next.animate([
        {transform:'perspective(900px) translateY('+sign*75+'%) rotateX('+(-sign*16)+'deg) scale(.96)',opacity:.55},
        {transform:'perspective(900px) translateY(0) rotateX(0deg) scale(1)',opacity:1}
      ],{duration:220,easing:'cubic-bezier(.2,.75,.25,1)'});
    }
  }, {passive:false});
}
