import { setupManager } from './manager';
import { bindGitHub } from './github';
export interface Services {
  SoundManager: Pick<typeof import('../../sites/webcode/src/engine/ui/SoundManager').SoundManager, 'playPop'>;
  showToast: typeof import('../../sites/webcode/src/engine/ui/toastManager').showToast;
  workbenchStore: Pick<typeof import('../../sites/webcode/src/engine/state/workbenchStore').workbenchStore, 'closeDrawer' | 'setTopMenu' | 'subscribe'>;
  vfs: Pick<typeof import('../../sites/webcode/src/engine/state/vfs').vfs, 'createFile' | 'flush' | 'getActiveFile' | 'getFiles' | 'getProjectId' | 'getStorageKey' | 'switchProject' | 'isInternal'> & {storage:Pick<typeof import('../../sites/webcode/src/engine/state/vfs').vfs.storage,'listFiles'|'readBinaryFile'>};
  projectManager: Pick<typeof import('../../sites/webcode/src/engine/storage/projectManager').projectManager, 'getActiveProject' | 'getProjects' | 'setActiveProjectId' | 'exportProjectZip'>;
  FileSystemAccessManager: Pick<typeof import('../../sites/webcode/src/engine/ui/FileSystemAccess').FileSystemAccessManager, 'getLinkedFolderName' | 'hasWritableAccess' | 'openLocalFolder' | 'syncToLinkedFolder'>;
  HistoryManager: Pick<typeof import('../../sites/webcode/src/engine/ui/HistoryManager').HistoryManager, 'openHistoryModal'>;
  fitTerminal: typeof import('../../sites/webcode/src/engine/ui/TerminalManager').fitTerminal;
  renderPreviewNow: typeof import('../../sites/webcode/src/engine/ui/livePreview').renderPreviewNow;
  getLastPreviewHtml: typeof import('../../sites/webcode/src/engine/ui/livePreview').getLastPreviewHtml;
}
export function setupTools({SoundManager,showToast,workbenchStore,vfs,projectManager,FileSystemAccessManager,HistoryManager,fitTerminal,renderPreviewNow,getLastPreviewHtml}: Services) {

  const topBarUnit = document.getElementById('top-bar-unit');
  if (!topBarUnit || topBarUnit.dataset.controlsBound === 'true') return;
  topBarUnit.dataset.controlsBound = 'true';

  const topPanelWindow = document.getElementById('top-panel-window');
  const topFileBtn = document.getElementById('top-btn-file');
  const bottomPanel = document.getElementById("bottom-panel-window")!;
  const bottomTabsBar = document.getElementById('bottom-file-tabs');

  let isTopOpen = false;
  let isMobilePreview = false;

  function syncTopMenuMeta() {
    const nameEl = document.getElementById('top-menu-project-name');
    const fsEl = document.getElementById('top-menu-fs-badge');
    const proj = projectManager.getActiveProject();
    if (nameEl) {
      nameEl.textContent = proj?.id === 'default' || proj?.id === 'webcode' ? 'root' : (proj?.name || 'root');
    }
    if (fsEl) {
      const linked = FileSystemAccessManager.getLinkedFolderName();
      fsEl.textContent = linked ? `FS: ${linked}` : 'Root';
    }
  }

  function setTopMenuOpen(next: boolean) {
    isTopOpen = next;
    workbenchStore.setTopMenu(isTopOpen);
    topFileBtn?.setAttribute('aria-expanded', isTopOpen ? 'true' : 'false');

    if (isTopOpen) {
      syncTopMenuMeta();
      topPanelWindow?.classList.remove('opacity-0', 'scale-95', '-translate-y-1.5', 'pointer-events-none');
      topPanelWindow?.classList.add('pointer-events-auto');
      topFileBtn?.classList.add('bg-white/20', 'text-white');
      bottomTabsBar?.classList.remove('hidden');
      SoundManager.playPop();
    } else {
      topPanelWindow?.classList.remove('pointer-events-auto');
      topPanelWindow?.classList.add('opacity-0', 'scale-95', '-translate-y-1.5', 'pointer-events-none');
      topFileBtn?.classList.remove('bg-white/20', 'text-white');
      bottomTabsBar?.classList.add('hidden');
    }
  }

  function toggleTopPanel() {
    setTopMenuOpen(!isTopOpen);
  }

  topFileBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleTopPanel();
  });

  window.addEventListener('webcode:project-changed', syncTopMenuMeta);
  window.addEventListener('webcode:fs-status-changed', syncTopMenuMeta);

  // Top menu actions
  document.getElementById('top-action-new-project')?.addEventListener('click', () => {
    setTopMenuOpen(false);
    window.dispatchEvent(new CustomEvent('webcode:prompt-new-project'));
  });
  document.getElementById('top-action-new-file')?.addEventListener('click', () => {
    setTopMenuOpen(false);
    window.dispatchEvent(new CustomEvent('webcode:prompt-new-file'));
  });
  document.getElementById('top-action-new-folder')?.addEventListener('click', () => {
    setTopMenuOpen(false);
    window.dispatchEvent(new CustomEvent('webcode:prompt-new-folder'));
  });
  document.getElementById('top-action-save')?.addEventListener('click', async () => {
    setTopMenuOpen(false);
    await vfs.flush();
    if (FileSystemAccessManager.hasWritableAccess()) {
      await FileSystemAccessManager.syncToLinkedFolder();
    } else {
      showToast('Saved locally', '✓');
    }
    SoundManager.playPop();
  });
  document.getElementById('top-action-open-folder')?.addEventListener('click', () => {
    setTopMenuOpen(false);
    FileSystemAccessManager.openLocalFolder();
  });
  document.getElementById('top-action-format')?.addEventListener('click', () => {
    setTopMenuOpen(false);
    document.dispatchEvent(new CustomEvent('webcode:format-document'));
  });
  document.getElementById('top-action-history')?.addEventListener('click', () => {
    setTopMenuOpen(false);
    HistoryManager.openHistoryModal();
  });
  document.getElementById('top-action-export-zip')?.addEventListener('click', () => {
    setTopMenuOpen(false);
    document.getElementById('desktop-export-btn')?.click();
  });
  document.getElementById('top-action-shortcuts')?.addEventListener('click', () => {
    setTopMenuOpen(false);
    document.getElementById('shortcuts-modal-backdrop')?.classList.remove('hidden');
  });

  // Preview Viewport Controls
  document.getElementById('preview-refresh-btn')?.addEventListener('click', () => {
    renderPreviewNow(() => (window as any).__editor?.getCode?.() || vfs.getActiveFile()?.content || '');
    SoundManager.playPop();
  });
  document.getElementById('preview-viewport-btn')?.addEventListener('click', (e) => {
    isMobilePreview = !isMobilePreview;
    const frame = document.getElementById('desktop-preview-frame');
    const btn = e.currentTarget as HTMLElement;
    if (frame) {
      if (isMobilePreview) {
        frame.style.width = '375px';
        frame.style.maxWidth = '100%';
        frame.classList.add('border-x', 'border-white/15');
      } else {
        frame.style.width = '100%';
        frame.classList.remove('border-x', 'border-white/15');
      }
    }
    if (btn) btn.textContent = isMobilePreview ? 'Mobile' : 'Full';
    SoundManager.playPop();
  });
  document.getElementById('preview-external-btn')?.addEventListener('click', () => {
    renderPreviewNow(() => (window as any).__editor?.getCode?.() || vfs.getActiveFile()?.content || '');
    const html = getLastPreviewHtml();
    if (html) {
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener');
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    }
  });

  // Terminal header buttons
  document.getElementById('terminal-clear-btn')?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('webcode:clear-terminal'));
    SoundManager.playPop();
  });
  // Top Bar Actions
  document.getElementById('top-btn-find')?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('webcode:open-palette', { detail: { query: '' } }));
  });
  document.addEventListener('click',e=>{
    if(isTopOpen && !(e.target as HTMLElement).closest('#top-panel-window')) setTopMenuOpen(false);
  });
  const routes:Record<string,string> = {projects:'projects',files:'explorer',console:'terminal',preview:'preview',settings:'settings',github:'github'};
  let page='';
  const projects=setupManager({vfs,projectManager,showToast},go);
  function display(next:string) {
    if (isTopOpen) setTopMenuOpen(false);
    page=next;
    const active=routes[next];
    bottomPanel.classList.toggle('hidden',!active);
    topBarUnit!.inert=!!active;
    document.getElementById('cells-editor-stage')!.inert=!!active;
    for(const panel of bottomPanel.querySelectorAll<HTMLElement>('.bottom-panel-content')) {
      panel.classList.toggle('hidden',panel.id!=='panel-'+active);
    }
    for(const link of bottomPanel.querySelectorAll('a')) {
      if(link.hash==='#'+next) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    if(next==='projects') projects();
    if(next==='console') requestAnimationFrame(()=>fitTerminal());
    if(next==='preview') renderPreviewNow(()=>(window as any).__editor?.getCode?.() || vfs.getActiveFile()?.content || '');
  }
  function go(next:string) {
    if(page===next) return;
    const url=location.pathname+location.search+(next?'#'+next:'');
    if (page) history.replaceState(next ? history.state : null,'',url);
    else history.pushState({tool:true},'',url);
    display(next);
  }
  function readRoute() {
    const slug=location.hash.slice(1);
    if(Object.hasOwn(routes,slug)) display(slug);
    else if(page) display('');
  }
  document.querySelectorAll<HTMLAnchorElement>('.tool-links a').forEach(link=>link.onclick=e=>{
    if(e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    go(link.hash.slice(1));
  });
  const back=()=>{
    if(!page) return;
    if(history.state?.tool) history.back();
    else go('');
  };
  document.getElementById('terminal-close-btn')!.onclick=back;
  window.addEventListener('hashchange',readRoute);
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape') return;
    if(isTopOpen) setTopMenuOpen(false);
    else if(page && document.getElementById('command-palette-backdrop')?.classList.contains('hidden')) back();
  });
  const open=(tool:string,tab?:string)=>go(tool==='explorer'?'files':tool==='terminal'?(tab==='preview'?'preview':'console'):'settings');
  (window as any).openBottomPanel=open;
  (window as any).closeBottomPanel=back;
  workbenchStore.subscribe(state=>{
    if(!state.isDrawerOpen || !state.activeTool) return;
    workbenchStore.closeDrawer();
    open(state.activeTool,state.activeSubTab || undefined);
  });
  window.addEventListener('webcode:enter-editor',()=>{
    if(page) go('');
  });
  window.addEventListener('webcode:project-changed',()=>{if(page==='files') go('')});
  window.addEventListener('webcode:notebook-ready',readRoute);
  if(document.querySelector('.nb-summary')) readRoute();
  bindGitHub(vfs);
}
