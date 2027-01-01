type Entry={path:string;type:string;size:number;sha:string};
type Workspace=Pick<typeof import('../../sites/webcode/src/engine/state/vfs').vfs,'getFiles'|'createFile'|'getProjectId'>;

export function bindGitHub(vfs:Workspace){
  const form=document.querySelector<HTMLFormElement>('#repo-form')!;
  const url=document.querySelector<HTMLInputElement>('#repo-path')!;
  const note=document.getElementById('repo-status')!;
  const filter=document.querySelector<HTMLInputElement>('#repo-filter')!;
  const list=document.getElementById('repo-list')!;
  let files:Entry[]=[], root='', request:AbortController;
  const api=async(path:string,signal:AbortSignal)=>{
    const response=await fetch('https://api.github.com/repos/'+path,{signal,credentials:'omit'});
    if(!response.ok) throw new Error(response.status===404?'Public repository or file not found.':response.status===403||response.status===429?'GitHub request limit reached. Try later.':'GitHub could not load this item.');
    return response.json();
  };
  function render(){
    const hits=files.filter(f=>f.path.toLowerCase().includes(filter.value.toLowerCase()));
    list.replaceChildren();
    note.textContent=hits.length>100?'First 100 matches. Filter to narrow the list.':hits.length+' files';
    for(const file of hits.slice(0,100)){
      const button=document.createElement('button');
      button.textContent=file.path;
      button.onclick=async()=>{
        const id=vfs.getProjectId();
        const signal=request.signal;
        button.disabled=true;
        note.textContent='Opening '+file.path;
        try{
          const blob=await api(root+'/git/blobs/'+file.sha,signal);
          if(blob.encoding!=='base64'||blob.size>500000) throw new Error('Choose a text file under 500 KB.');
          const bytes=Uint8Array.from(atob(blob.content),c=>c.charCodeAt(0));
          if(bytes.includes(0)) throw new Error('Binary files cannot be edited.');
          const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
          if(id!==vfs.getProjectId() || location.hash!=='#github' || signal.aborted) return;
          const name=file.path.split('/').pop()!;
          let target=name;
          for(let i=2;vfs.getFiles().some(f=>f.id===target);i++) target=i+'-'+name;
          const created=await vfs.createFile(target,undefined,text,false);
          if(!created || id!==vfs.getProjectId()) throw new Error('File could not be opened in this project.');
          note.textContent='Imported '+target;
          if(location.hash==='#github') window.dispatchEvent(new CustomEvent('webcode:tab-switch',{detail:{fileId:created.id}}));
        }catch(e){if(!signal.aborted) note.textContent=e instanceof TypeError?'Check the connection or choose a UTF-8 text file.':(e as Error).message}
        finally{button.disabled=false}
      };
      list.append(button);
    }
  }
  filter.oninput=render;
  form.onsubmit=async e=>{
    e.preventDefault();
    request?.abort();
    request=new AbortController();
    const signal=request.signal;
    list.replaceChildren();filter.hidden=true;filter.value='';
    root=url.value.trim().replace(/^https?:\/\/(www\.)?github\.com\//i,'').replace(/\/$/,'').replace(/\.git$/,'');
    if(!/^[\w-]+\/[\w.-]+$/.test(root)||/^\.+$/.test(root.split('/')[1])){
      note.textContent='Enter owner/repository or a GitHub repository URL.';return;
    }
    url.blur();note.textContent='Reading '+root;
    try{
      const repo=await api(root,signal);
      const result=await api(root+"/git/trees/"+encodeURIComponent(repo.default_branch)+"?recursive=1",signal);
      if(signal.aborted)return;
      files=result.tree.filter((f:Entry)=>f.type==='blob'&&f.size<=500000&&!/(^|\/)\.|[\\\\]/.test(f.path));
      filter.hidden=false;render();
      if(result.truncated) note.textContent='GitHub returned a partial tree.';
    }catch(e){if(!signal.aborted) note.textContent=(e as Error).message}
  };
}
