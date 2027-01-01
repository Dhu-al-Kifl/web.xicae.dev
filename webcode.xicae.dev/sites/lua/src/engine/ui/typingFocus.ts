/**
 * Typing Focus Lens Engine
 * Ergonomic, spotlight lens that highlights active code lines with soft ambient backdrop dimming.
 * Adheres strictly to < 300 lines rule.
 */
import type { EditorView } from '@codemirror/view';
import { safeStorage } from '../storage/safeStorage';

export class TypingFocusEngine {
  private view: EditorView | null = null;
  private lens: HTMLElement | null = null;
  private backdrop: HTMLElement | null = null;
  private topBar: HTMLElement | null = null;
  private bottomBar: HTMLElement | null = null;
  private idleTimeout: any = null;
  private rafId: number | null = null;
  private isActive: boolean = false;
  private isEnabled: boolean = true;
  private isDestroyed: boolean = false;
  private onToggleBound: ((e: any) => void) | null = null;
  private onKeydownBound: ((e: KeyboardEvent) => void) | null = null;
  private onScrollBound: (() => void) | null = null;
  private scrollerElem: Element | null = null;

  constructor() {
    this.isEnabled = safeStorage.getItem('webcode_focus_mode') !== 'false';
  }

  public init(view: EditorView) {
    this.view = view;
    this.lens = document.getElementById('editor-focus-lens');
    this.backdrop = document.getElementById('editor-focus-backdrop');
    this.topBar = document.getElementById('top-bar-unit');
    this.bottomBar = document.getElementById('bottom-bar-unit');

    if (!this.lens || !this.backdrop) return;

    // Listen to focus toggle events from settings
    this.onToggleBound = (e: any) => {
      this.isEnabled = e.detail?.enabled ?? true;
      if (!this.isEnabled) this.deactivate();
    };
    window.addEventListener('webcode:focus-mode-toggle', this.onToggleBound);

    // Listen to escape key to immediately exit focus mode
    this.onKeydownBound = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && this.isActive) {
        this.deactivate();
      }
    };
    window.addEventListener('keydown', this.onKeydownBound);

    // Scroll listener on CodeMirror scroller
    this.scrollerElem = view.dom.querySelector('.cm-scroller');
    if (this.scrollerElem) {
      this.onScrollBound = () => {
        if (this.isActive) this.updatePosition();
      };
      this.scrollerElem.addEventListener('scroll', this.onScrollBound, { passive: true });
    }
  }

  public onTyping() {
    if (!this.isEnabled || !this.view || this.isDestroyed) return;
    this.activate();
    if (this.rafId === null) {
      this.rafId = requestAnimationFrame(() => {
        this.rafId = null;
        this.updatePosition();
      });
    }

    // Reset idle timeout
    if (this.idleTimeout) clearTimeout(this.idleTimeout);
    this.idleTimeout = setTimeout(() => {
      this.deactivate();
    }, 1600);
  }

  private activate() {
    if (this.isActive) return;
    this.isActive = true;

    this.lens?.classList.add('active');
    this.backdrop?.classList.add('active');
    this.view?.dom.classList.add('typing-focused');
    this.topBar?.classList.add('typing-idle-fade');
    this.bottomBar?.classList.add('typing-idle-fade');
  }

  public deactivate() {
    if (!this.isActive) return;
    this.isActive = false;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    if (this.idleTimeout) {
      clearTimeout(this.idleTimeout);
      this.idleTimeout = null;
    }

    this.lens?.classList.remove('active');
    this.backdrop?.classList.remove('active');
    if (this.backdrop) {
      this.backdrop.style.clipPath = '';
    }
    this.view?.dom.classList.remove('typing-focused');
    this.topBar?.classList.remove('typing-idle-fade');
    this.bottomBar?.classList.remove('typing-idle-fade');
  }

  public updatePosition() {
    if (!this.view || !this.lens || !this.backdrop) return;

    try {
      const head = this.view.state.selection.main.head;
      const coords = this.view.coordsAtPos(head);
      const line = this.view.state.doc.lineAt(head);
      const lineBlock = this.view.lineBlockAt(head);
      const editorRect = this.view.dom.getBoundingClientRect();
      const scroller = this.view.dom.querySelector('.cm-scroller');
      const scrollTop = scroller ? scroller.scrollTop : 0;

      // Real line height is lineBlock.height (~22px)
      const baseLineHeight = Math.max(22, Math.round(lineBlock.height || 22));
      const lensHeight = baseLineHeight + 6; // 28px snug rectangle

      // Viewport Y of line
      const fallbackTop = editorRect.top + (lineBlock.top - scrollTop);
      const rawTop = coords ? (coords.top - 3) : (fallbackTop - 3);
      const targetTop = Math.max(6, Math.min(window.innerHeight - 80, Math.round(rawTop)));

      // Horizontal metrics: starts right after gutter
      const gutterElem = this.view.dom.querySelector('.cm-gutters');
      const gutterRect = gutterElem?.getBoundingClientRect();
      const gutterRight = gutterRect ? gutterRect.right : 46;
      const targetLeft = Math.round(gutterRight + 4);

      // Snug, compact rectangle width matching line content
      const textLen = line.text.trimEnd().length;
      let targetWidth = Math.max(160, Math.round(textLen * 8.5 + 32));

      // Ensure cursor is covered if typed further
      if (coords && coords.right > targetLeft + targetWidth - 20) {
        targetWidth = Math.round(coords.right - targetLeft + 28);
      }

      // Strictly compact: maximum 480px
      const maxAvailable = window.innerWidth - targetLeft - 20;
      targetWidth = Math.min(targetWidth, Math.min(480, maxAvailable));

      // Apply coordinates to lens
      this.lens.style.top = `${targetTop}px`;
      this.lens.style.left = `${targetLeft}px`;
      this.lens.style.width = `${targetWidth}px`;
      this.lens.style.height = `${lensHeight}px`;

      // Punch crystal-clear cutout hole in backdrop so active line is sharp & unblurred
      const L = targetLeft;
      const T = targetTop;
      const R = L + targetWidth;
      const B = T + lensHeight;
      this.backdrop.style.clipPath = `polygon(0% 0%, 0% 100%, ${L}px 100%, ${L}px ${T}px, ${R}px ${T}px, ${R}px ${B}px, ${L}px ${B}px, ${L}px 100%, 100% 100%, 100% 0%)`;
    } catch {
      // Fallback gracefully on geometry mismatch
    }
  }

  public destroy() {
    this.isDestroyed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.onToggleBound) {
      window.removeEventListener('webcode:focus-mode-toggle', this.onToggleBound);
      this.onToggleBound = null;
    }
    if (this.onKeydownBound) {
      window.removeEventListener('keydown', this.onKeydownBound);
      this.onKeydownBound = null;
    }
    if (this.scrollerElem && this.onScrollBound) {
      this.scrollerElem.removeEventListener('scroll', this.onScrollBound);
      this.onScrollBound = null;
      this.scrollerElem = null;
    }
    this.deactivate();
    this.view = null;
  }
}
