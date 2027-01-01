import type { Services } from './tools';
import { listRuns, clearRuns, type Run } from './runs';

function element<K extends keyof HTMLElementTagNameMap>(tag:K, text='', cls='') {
  const node=document.createElement(tag);
  node.textContent=text;
  node.className=cls;
  return node;
}
function button(label:string, action:()=>void, cls='') {
  const b=element('button',label,cls);
  b.type='button';
  b.onclick=action;
  return b;
}
function download(blob:Blob,name:string){
  const a=element('a');
  a.href=URL.createObjectURL(blob);
  a.download=name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}

export function setupManager({vfs,projectManager,showToast}:Pick<Services,'vfs'|'projectManager'|'showToast'>, go:(slug:string)=>void) {
  const page=document.getElementById('panel-projects')!;
  const dialog=document.querySelector<HTMLDialogElement>('#project-switcher')!;
  const root=element('section','','manager');
  const head=element('div','','mgr-head');
  const controls=element('div','','mgr-controls');
  const list=element('div','','mgr-list');
  const search=element('input');
  search.placeholder='Find a file';
  search.type='search';
  search.setAttribute('aria-label','Find a file');
  root.append(head,controls,list);
  let project='', folder='', view:'files'|'runs'='files', generation=0;
  let names:string[]=[];
  const current=()=>vfs.getProjectId()||'default';
  const title=(id:string)=>projectManager.getProjects().find(p=>p.id===id)?.name ?? id;
  const fail=()=>showToast('Could not access local project storage','!');
  function row(name:string,meta:string,click:()=>void,kind:string) {
    const item=button('',click,'mgr-row '+kind);
    item.append(element('strong',name),element('small',meta));
    list.append(item);
    return item;
  }
  function drawFolder(){
    list.replaceChildren();
    const term=search.value.toLowerCase().trim();
    const dirs=new Set<string>();
    const items:string[]=[];
    const prefix=folder?folder+'/':'';
    for(const path of names){
      if(term){
        if(path.toLowerCase().includes(term) && !path.endsWith('/.keep')) items.push(path);
      } else if(path.startsWith(prefix)){
        const part=path.slice(prefix.length);
        if(part.includes('/')) dirs.add(part.split('/')[0]);
        else if(part!=='.keep') items.push(path);
      }
    }
    for(const dir of [...dirs].sort()) row(dir,'›',()=>{folder=prefix+dir;render()},'folder');
    for(const path of items.sort()){
      const name=term?path:path.slice(prefix.length);
      row(name,path===vfs.getActiveFile()?.id && current()===project?'Open':'',()=>openFile(path),'file');
    }
    if(!list.childElementCount) list.append(element('p',term?'No matches':'Empty folder'));
  }
  search.oninput=drawFolder;
  async function activate(id:string){
    if(current()===id)return;
    const wb=document.getElementById('desktop-workbench')!;
    await vfs.switchProject(id,wb.dataset.lang,wb.dataset.ext,decodeURIComponent(wb.dataset.code||''));
    projectManager.setActiveProjectId(id);
    const route=new URL(location.href);
    route.searchParams.delete('project');
    history.replaceState(history.state,'',route);
  }
  async function openFile(path:string,source?:string){
    const owner=project;
    root.inert=true;
    try {
      await activate(owner);
      if(source!==undefined){
        const stem=path.replace(/(\.[^./]+)?$/,'.run$1');
        path=stem;
        for(let n=2;vfs.getFiles().some(f=>f.id===path);n++)path=stem.replace('.run','.run-'+n);
        await vfs.createFile(path,undefined,source,false);
      }
      const file=vfs.getFiles().find(f=>f.id===path);
      if(!file){showToast('File unavailable','!');return}
      if(file.isBinary){
        const data=await vfs.storage.readBinaryFile(vfs.getStorageKey(path));
        if(data) download(new Blob([data.slice()]),path.split('/').pop()!);
        return;
      }
      if(dialog.open) dialog.close();
      window.dispatchEvent(new CustomEvent('webcode:tab-switch',{detail:{fileId:path}}));
    } catch {fail()} finally {root.inert=false}
  }
  function detail(run:Run){
    list.replaceChildren();
    controls.replaceChildren(button('‹ Runs',render),button('Save log',()=>download(new Blob([run.output],{type:'text/plain'}),run.file.split('/').pop()+'.log')));
    if(run.source!==null) controls.append(button('Open copy',()=>openFile(run.file,run.source!)));
    list.append(element('strong',run.file),element('p',run.state+' · '+new Date(run.time).toLocaleString()+' · '+run.ms+' ms'),
      element('pre',run.output),element('strong','Source'),element('pre',run.source??'Source exceeded 256 Ki characters.'));
  }
  async function render(){
    const ticket=++generation;
    const id=project;
    list.replaceChildren();
    list.scrollTop=0;
    head.replaceChildren(button('Projects',()=>start('')));
    controls.replaceChildren();
    if(dialog.open) head.append(button('Close',()=>dialog.close(),'mgr-close'));
    if(!id){
      controls.append(button('+ Project',()=>{
        dialog.close();
        document.getElementById('explorer-new-project-btn')!.click();
      }));
      for(const p of projectManager.getProjects()) row(p.name,p.id===current()?'Active':p.template,()=>start(p.id),'folder');
      return;
    }
    const crumb=button(title(id),()=>start(id),'mgr-name');
    head.firstChild!.after(crumb);
    const files=button('Files',()=>{view='files';render()},view==='files'?'selected':'');
    const runs=button('Runs',()=>{view='runs';render()},view==='runs'?'selected':'');
    controls.append(files,runs);
    try{
      if(view==='runs'){
        const records=await listRuns(id);
        if(ticket!==generation)return;
        if(!records.length) list.append(element('p','No runs saved on this device.'));
        else {
          controls.append(button('Clear',async()=>{
            if(confirm('Clear saved runs for this project?')){
              try{await clearRuns(id);render()}catch{fail()}
            }
          }));
          for(const run of records) row(run.file,new Date(run.time).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})+' · '+run.state,()=>detail(run),'result');
        }
        return;
      }
      controls.append(button('Manage',async()=>{
        try{await activate(id);dialog.close();go('files')}catch{fail()}
      }),button('ZIP',async()=>{
        try{
          await vfs.flush();
          download(await projectManager.exportProjectZip(id),title(id)+'.zip');
        }catch{fail()}
      }));
      if(folder) {
        const up=button('‹ '+folder,()=>{folder=folder.split('/').slice(0,-1).join('/');render()},'mgr-up');
        controls.append(up);
      }
      search.value='';
      controls.append(search);
      const base=id==='default'?'':'projects/'+id+'/';
      const paths=id===current()?vfs.getFiles().map(f=>f.name):
        (await vfs.storage.listFiles()).filter(path=>base?path.startsWith(base):!path.startsWith('projects/')).map(path=>path.slice(base.length));
      if(ticket!==generation)return;
      names=paths.filter(path=>!vfs.isInternal(path) && path!=='.keep');
      drawFolder();
    }catch{if(ticket===generation)list.textContent='Could not read local storage.'}
  }
  function start(id:string){
    project=id;folder='';view='files';render();
  }
  document.addEventListener('click',e=>{
    if(!(e.target as Element).closest('.nb-browse'))return;
    dialog.append(root);dialog.showModal();start(current());
  });
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  document.getElementById('browse-projects')!.onclick=()=>go('projects');
  return ()=>{page.append(root);start('')};
}
