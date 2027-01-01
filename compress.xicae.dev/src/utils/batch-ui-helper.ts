import type { BatchItem } from '../types/batch';
import { formatBytes } from './media-detection';

export function renderCategoryIcon(cat: string): string {
  if (cat === 'video') {
    return `<svg class="w-4 h-4 text-[#10B981] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>`;
  }
  if (cat === 'audio') {
    return `<svg class="w-4 h-4 text-[#c85a3e] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/></svg>`;
  }
  return `<svg class="w-4 h-4 text-[#d4c4b8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>`;
}

export function renderStatusPill(status: string): string {
  if (status === 'processing') {
    return `<span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-[#10B981]/20 text-[#ffffff] border border-[#10B981]/40 animate-pulse">PROCESSING</span>`;
  }
  if (status === 'done') {
    return `<span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-[#48bb78]/20 text-[#9ae6b4] border border-[#48bb78]/40">DONE</span>`;
  }
  if (status === 'error') {
    return `<span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/40">ERROR</span>`;
  }
  return `<span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-white/[0.05] text-[#a1a1aa] border border-white/10">QUEUED</span>`;
}

export function renderQueueItemHtml(it: BatchItem): string {
  const sizeText =
    it.status === 'done' && it.compressedSize
      ? `${formatBytes(it.originalSize)} → ${formatBytes(it.compressedSize)}`
      : formatBytes(it.originalSize);

  const savedBadge =
    it.savedPercent && it.savedPercent > 0
      ? `<span class="text-[#48bb78] font-bold text-[10px]">(-${it.savedPercent}%)</span>`
      : '';

  return `
    <div class="rounded-2xl bg-white/[0.02] border border-white/10 p-2.5 sm:p-3 flex flex-col gap-1.5 transition-all">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-2 min-w-0">
          ${renderCategoryIcon(it.category)}
          <span class="font-mono text-xs text-white font-medium truncate" title="${it.file.name}">
            ${it.file.name}
          </span>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <div class="text-[11px] font-mono text-[#a1a1aa] flex items-center gap-1.5">
            <span>${sizeText}</span>
            ${savedBadge}
          </div>
          ${renderStatusPill(it.status)}
          <button
            type="button"
            data-remove-id="${it.id}"
            class="batch-remove-item-btn w-6 h-6 rounded-full hover:bg-rose-500/20 text-[#a1a1aa] hover:text-rose-400 flex items-center justify-center text-xs transition-colors cursor-pointer"
            title="Remove item"
          >✕</button>
        </div>
      </div>
      <div class="w-full bg-white/5 h-1 rounded-full overflow-hidden">
        <div class="h-full bg-gradient-to-r from-[#10B981] to-[#c85a3e] transition-all duration-150" style="width: ${it.progress}%"></div>
      </div>
    </div>
  `;
}
