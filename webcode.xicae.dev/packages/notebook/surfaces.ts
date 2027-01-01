// Keep the live controls in sync with the workbench's existing tool and settings state.
export function bindSurfaces() {
  const byId = (id:string) => document.getElementById(id)!;
  const drawer = byId('bottom-panel-window');
  const sync = () => {
    const sound=byId('settings-sound-toggle');
    sound.setAttribute('aria-checked',String(byId('sound-toggle-knob').classList.contains('translate-x-5')));
    const size=(byId('settings-tab-size') as HTMLSelectElement).value;
    drawer.querySelectorAll<HTMLElement>('.tab-size-btn').forEach(button =>
      button.setAttribute('aria-pressed',String(button.dataset.tab===size)));
    document.documentElement.style.setProperty('--indent',size);
  };
  new ResizeObserver(sync).observe(drawer);
  drawer.addEventListener('click',sync);
  window.addEventListener('webcode:customize-updated',sync);
  byId('nb-cancel-file').onclick = () => byId('new-file-inline-box').classList.add('hidden');
  const wrap = byId('customize-toggle-wrap') as HTMLInputElement;
  const lines = byId('customize-toggle-linenumbers') as HTMLInputElement;
  const reconcile = () => {
    // The plain text editor has one gutter row per logical line.
    if(wrap.checked && lines.checked) lines.checked=false;
  };
  window.addEventListener('webcode:customize-updated',reconcile);
  lines.addEventListener('change',()=>{if(lines.checked && wrap.checked) wrap.click()},true);
  wrap.addEventListener('change',()=>{if(lines.checked && wrap.checked) lines.click()},true);
  reconcile();
  sync();

  requestAnimationFrame(()=>{reconcile();sync()});
  bindSearch();
}

function bindSearch() {
  const input=document.querySelector<HTMLInputElement>('#palette-search-input')!;
  input.placeholder='Find files or actions';
  input.setAttribute('aria-label','Search workspace');
  const modes = document.createElement('div');
  modes.className='search-modes';
  const results = document.getElementById('palette-results-list')!;
  const exit = document.createElement('button');
  exit.setAttribute('aria-label','Close search');
  exit.textContent='×';
  exit.onclick=()=>document.getElementById('command-palette-backdrop')!.click();
  input.after(exit);
  const prefix = () => /^[?>@]/.test(input.value) ? input.value[0] : '';
  for(const [label,value] of [['All',''],['Code','?'],['Symbols','@'],['Actions','>']]){
    const button=document.createElement('button');
    button.textContent=label;
    button.dataset.prefix=value;
    button.onclick=()=>{
      input.value=value+input.value.slice(prefix().length);
      input.dispatchEvent(new Event('input'));
      input.focus();
    };
    modes.append(button);
  }
  results.before(modes);
  const update=()=> {
    modes.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.prefix===prefix())));
    results.scrollTop=0;
  };
  new MutationObserver(update).observe(results,{childList:true});
  update();
  input.addEventListener('keydown',e=>{
    const items=Array.from(results.querySelectorAll<HTMLElement>('.palette-item'));
    const index=items.findIndex(i=>i.hasAttribute('data-current'));
    if(e.key==='Enter' && index!==-1) {
      e.preventDefault();e.stopImmediatePropagation();items[index].click();return;
    }
    if(!['ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!items.length) return;
    items[index]?.removeAttribute('data-current');
    const i=e.key==='ArrowDown'?index+1:(index<=0?items.length:index)-1;
    const next=items[(i+items.length)%items.length];
    next.setAttribute('data-current','');
    next.scrollIntoView({block:'nearest'});
  },true);
}
