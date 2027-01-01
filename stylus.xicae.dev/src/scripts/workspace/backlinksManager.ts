const escapeHtml = (v: unknown): string => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
import type { Page } from '../../types/workspace';

export interface BacklinkReference {
  page: Page;
  snippets: string[];
}

export class BacklinksManager {
  private container: HTMLElement;
  private onSelectPage: ((pageId: string) => void) | null = null;

  constructor(container: HTMLElement, onSelectPage?: (pageId: string) => void) {
    this.container = container;
    this.onSelectPage = onSelectPage || null;
  }

  public update(currentPage: Page, allPages: Page[]): void {
    if (!currentPage || !allPages) {
      this.container.innerHTML = '';
      this.container.classList.add('hidden');
      return;
    }

    const references = this.findReferences(currentPage, allPages);

    if (references.length === 0) {
      this.container.innerHTML = '';
      this.container.classList.add('hidden');
      return;
    }

    this.container.classList.remove('hidden');
    this.render(references);
  }

  private findReferences(currentPage: Page, allPages: Page[]): BacklinkReference[] {
    const results: BacklinkReference[] = [];
    const targetId = currentPage.id;
    const targetTitle = (currentPage.title || '').trim().toLowerCase();

    for (const page of allPages) {
      if (page.id === targetId || page.isArchived) continue;

      const snippets: string[] = [];
      for (const block of page.blocks) {
        const content = block.content || '';
        const hasIdRef = content.includes(`data-page-id="${targetId}"`);
        const hasTitleRef = targetTitle.length > 1 && content.toLowerCase().includes(`[[${targetTitle}]]`);

        if (hasIdRef || hasTitleRef) {
          const cleanText = content.replace(/<[^>]*>?/gm, '').trim();
          snippets.push(cleanText.slice(0, 100) + (cleanText.length > 100 ? '...' : ''));
        }
      }

      if (snippets.length > 0) {
        results.push({ page, snippets });
      }
    }

    return results;
  }

  private render(references: BacklinkReference[]): void {
    this.container.innerHTML = `
      <details class="backlinks-drawer group w-full rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.015] dark:bg-white/[0.02] p-4 my-6 transition-all" open>
        <summary class="cursor-pointer font-semibold text-xs text-ink-secondary dark:text-gray-300 flex items-center justify-between select-none outline-none list-none">
          <div class="flex items-center gap-2">
            <span>🔗</span>
            <span>Linked References</span>
            <span class="px-1.5 py-0.5 rounded-full bg-ruby-core/10 text-ruby-core text-[10px] font-mono font-bold">${references.length}</span>
          </div>
          <span class="text-[10px] text-ink-muted transition-transform group-open:rotate-180">▼</span>
        </summary>
        <div class="space-y-2 mt-3 pt-3 border-t border-black/5 dark:border-white/5">
          ${references
            .map(
              (ref) => `
            <div data-backlink-page="${escapeHtml(ref.page.id)}" class="p-2.5 rounded-xl border border-black/5 dark:border-white/5 bg-white dark:bg-[#16171d] hover:border-ruby-core/30 cursor-pointer transition-all group/item">
              <div class="flex items-center gap-2 mb-1">
                <span class="text-sm shrink-0">${escapeHtml(ref.page.icon || '📄')}</span>
                <span class="text-xs font-semibold text-ink-primary dark:text-white group-hover/item:text-ruby-core transition-colors">${escapeHtml(ref.page.title || 'Untitled')}</span>
              </div>
              <div class="text-[11px] text-ink-muted pl-6 font-mono space-y-0.5">
                ${ref.snippets.map((snip) => `<p class="truncate">"${escapeHtml(snip)}"</p>`).join('')}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </details>
    `;

    this.container.querySelectorAll('[data-backlink-page]').forEach((el) => {
      el.addEventListener('click', () => {
        const pageId = (el as HTMLElement).dataset.backlinkPage;
        if (pageId && this.onSelectPage) {
          this.onSelectPage(pageId);
        } else if (pageId) {
          window.dispatchEvent(new CustomEvent('switch-page', { detail: { pageId } }));
        }
      });
    });
  }
}
