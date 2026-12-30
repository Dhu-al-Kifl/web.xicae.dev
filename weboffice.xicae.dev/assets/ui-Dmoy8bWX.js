(function(){const o=document.createElement("link").relList;if(o&&o.supports&&o.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))n(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const s of r.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&n(s)}).observe(document,{childList:!0,subtree:!0});function t(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(a){if(a.ep)return;a.ep=!0;const r=t(a);fetch(a.href,r)}})();/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T=(e,o,t=[])=>{const n=document.createElementNS("http://www.w3.org/2000/svg",e);return Object.keys(o).forEach(a=>{n.setAttribute(a,String(o[a]))}),t.length&&t.forEach(a=>{const r=T(...a);n.appendChild(r)}),n};var H=([e,o,t])=>T(e,o,t);/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B=["svg",b,[["path",{d:"m15 18-6-6 6-6"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R=["svg",b,[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["polyline",{points:"7 10 12 15 17 10"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q=["svg",b,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m3 15 2 2 4-4"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I=["svg",b,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M10 9H8"}],["path",{d:"M16 13H8"}],["path",{d:"M16 17H8"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F=["svg",b,[["rect",{width:"8",height:"5",x:"14",y:"17",rx:"1"}],["path",{d:"M10 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v2.5"}],["path",{d:"M20 17v-2a2 2 0 1 0-4 0v2"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W=["svg",b,[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j=["svg",b,[["path",{d:"M2 3h20"}],["path",{d:"M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"}],["path",{d:"m7 21 5-5 5 5"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D=["svg",b,[["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U=["svg",b,[["path",{d:"M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z"}],["path",{d:"M15 3v4a2 2 0 0 0 2 2h4"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z=["svg",b,[["path",{d:"M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"}]]],X="xicae_weboffice_v2",V=2,K=["docs","workbooks","decks","notes","blobs"];let x=null;const _={docs:new Map,workbooks:new Map,decks:new Map,notes:new Map,blobs:new Map};function C(){return x||(typeof indexedDB>"u"?(x=Promise.resolve(null),x):(x=new Promise(e=>{try{const o=indexedDB.open(X,V);o.onupgradeneeded=()=>{const t=o.result;for(const n of K)t.objectStoreNames.contains(n)||t.createObjectStore(n,{keyPath:"id"})},o.onsuccess=()=>e(o.result),o.onerror=()=>e(null),o.onblocked=()=>e(null)}catch{e(null)}}),x))}function O(e){const o=typeof crypto<"u"&&typeof crypto.randomUUID=="function"?crypto.randomUUID().slice(0,8):Math.random().toString(36).slice(2,10);return`${e}_${Date.now().toString(36)}_${o}`}async function $(e){const o=await C();return o?new Promise(t=>{try{const a=o.transaction(e,"readonly").objectStore(e).getAll();a.onsuccess=()=>{const r=a.result||[];t(r.sort((s,p)=>(p.updatedAt||0)-(s.updatedAt||0)))},a.onerror=()=>t([])}catch{t([])}}):Array.from(_[e].values()).sort((t,n)=>n.updatedAt-t.updatedAt)}async function M(e,o){const t=await C();return t?new Promise(n=>{try{const r=t.transaction(e,"readonly").objectStore(e).get(o);r.onsuccess=()=>n(r.result||null),r.onerror=()=>n(null)}catch{n(null)}}):_[e].get(o)||null}async function k(e,o){const t=await C();return _[e].set(o.id,o),t?new Promise((n,a)=>{try{const r=t.transaction(e,"readwrite");r.objectStore(e).put(o),r.oncomplete=()=>n(o),r.onerror=()=>a(r.error||new Error("IndexedDB write failed"))}catch(r){a(r)}}):o}async function A(e,o){_[e].delete(o);const t=await C();if(t)return new Promise(n=>{try{const a=t.transaction(e,"readwrite");a.objectStore(e).delete(o),a.oncomplete=()=>n(),a.onerror=()=>n()}catch{n()}})}let N=!1;async function G(){if(!(N||typeof localStorage>"u")){N=!0;try{if(localStorage.getItem("weboffice_migrated_v2")==="1")return;const o=localStorage.getItem("weboffice_docs_v1");if(o){const n=JSON.parse(o);if(Array.isArray(n))for(const a of n){if(!a||typeof a!="object")continue;const r={id:String(a.id||O("doc")),title:String(a.title||"Untitled Document"),html:String(a.html||""),markdown:String(a.markdown||""),pageSize:a.pageSize==="letter"?"letter":"a4",fontFamily:"sans",preset:a.preset,comments:[],snapshots:[],createdAt:Number(a.updatedAt||Date.now()),updatedAt:Number(a.updatedAt||Date.now())};await k("docs",r)}}const t=localStorage.getItem("weboffice_workbook_v1");if(t){const n=JSON.parse(t);if(n&&Array.isArray(n.sheets)){const a=n.sheets.map((r,s)=>{const p={},l=Array.isArray(r.matrix)?r.matrix:[];return l.forEach((i,u)=>{Array.isArray(i)&&i.forEach((c,f)=>{c!==""&&c!==null&&c!==void 0&&(p[`${J(f)}${u+1}`]=String(c))})}),{id:String(r.id||`sheet-${s+1}`),name:String(r.name||`Sheet ${s+1}`),rows:Math.max(40,l.length+10),cols:Math.max(16,(l[0]?.length||0)+4),cells:p,styles:{},colWidths:{},freezeRow:!0,freezeCol:!1,rules:[]}});await k("workbooks",{id:"wb_legacy",title:String(n.title||"Migrated Workbook"),activeSheetId:String(n.activeSheetId||a[0]?.id||"sheet-1"),sheets:a,createdAt:Number(n.updatedAt||Date.now()),updatedAt:Number(n.updatedAt||Date.now())})}}localStorage.setItem("weboffice_migrated_v2","1")}catch{}}}function J(e){let o=e+1,t="";for(;o>0;){const n=(o-1)%26;t=String.fromCharCode(65+n)+t,o=Math.floor((o-n)/26)}return t}const v={docs:{list:()=>$("docs"),get:e=>M("docs",e),save:e=>k("docs",{...e,updatedAt:Date.now()}),delete:e=>A("docs",e)},workbooks:{list:()=>$("workbooks"),get:e=>M("workbooks",e),save:e=>k("workbooks",{...e,updatedAt:Date.now()}),delete:e=>A("workbooks",e)},decks:{list:()=>$("decks"),get:e=>M("decks",e),save:e=>k("decks",{...e,updatedAt:Date.now()}),delete:e=>A("decks",e)},notes:{list:()=>$("notes"),get:e=>M("notes",e),save:e=>k("notes",{...e,updatedAt:Date.now()}),delete:e=>A("notes",e)}};async function Q(){const[e,o,t,n]=await Promise.all([v.docs.list(),v.workbooks.list(),v.decks.list(),v.notes.list()]);return{version:2,exportedAt:new Date().toISOString(),docs:e,workbooks:o,decks:t,notes:n}}async function Y(e,o=!1){const t=["docs","workbooks","decks","notes"];if(e?.version!==2)throw new Error("Unsupported backup version");const n=t.flatMap(l=>{const i=e[l];if(!Array.isArray(i))throw new Error("Missing backup section");const u=new Set;return i.map(c=>{if(!c||typeof c.id!="string"||!c.id.trim()||u.has(c.id)||typeof c.title!="string"||!Number.isFinite(c.updatedAt)||l==="docs"&&!("html"in c&&typeof c.html=="string")||l==="notes"&&!("content"in c&&typeof c.content=="string")||l==="decks"&&!("slides"in c&&Array.isArray(c.slides))||l==="workbooks"&&!("sheets"in c&&Array.isArray(c.sheets)&&c.sheets.some(f=>f?.id===c.activeSheetId)))throw new Error("Invalid backup record");return u.add(c.id),{store:l,item:c}})}),a=await C();if(!a)throw new Error("Storage unavailable");let r=0,s=0;const p=[];if(await new Promise((l,i)=>{const u=a.transaction([...t],"readwrite");u.oncomplete=()=>l(),u.onabort=()=>i(u.error||new Error("Restore aborted"));try{if(o)for(const c of t)u.objectStore(c).clear();for(const{store:c,item:f}of n){const m=u.objectStore(c),h=m.get(f.id);h.onsuccess=()=>{if(h.result&&JSON.stringify(h.result)===JSON.stringify(f)){s++;return}const d=h.result?{...f,id:O(c),title:f.title+" (restored)"}:f;h.result&&r++,m.add(d),p.push({store:c,item:d})}}}catch(c){u.abort(),i(c)}}),o)for(const l of t)_[l].clear();for(const{store:l,item:i}of p)_[l].set(i.id,i);return{count:p.length,copies:r,skipped:s}}async function ee(){if(typeof navigator>"u"||!navigator.storage?.getDirectory)return[];try{const e=await navigator.storage.getDirectory(),o=[];for await(const[t,n]of e)if(n.kind==="file"){const a=await n.getFile();o.push({name:t,size:a.size})}return o.sort((t,n)=>t.name.localeCompare(n.name))}catch{return[]}}async function te(e){if(!e||e.includes("..")||e.includes("/")||e.includes("\\"))return null;try{return await(await(await navigator.storage.getDirectory()).getFileHandle(e)).getFile()}catch{return null}}async function oe(e){if(!e||e.includes("..")||e.includes("/")||e.includes("\\"))return!1;try{return await(await navigator.storage.getDirectory()).removeEntry(e),!0}catch{return!1}}function ne(e,o){const t=URL.createObjectURL(e),n=document.createElement("a");n.href=t,n.download=o,n.style.display="none",document.body.appendChild(n),n.click(),setTimeout(()=>{n.remove(),URL.revokeObjectURL(t)},2e3)}function ae(e){return e<1024?`${e} B`:e<1024*1024?`${(e/1024).toFixed(1)} KB`:e<1024*1024*1024?`${(e/1048576).toFixed(1)} MB`:`${(e/1073741824).toFixed(2)} GB`}function re(e){const o=Math.max(0,Date.now()-e),t=Math.floor(o/1e3);if(t<10)return"just now";if(t<60)return`${t}s ago`;const n=Math.floor(t/60);if(n<60)return`${n}m ago`;const a=Math.floor(n/60);return a<24?`${a}h ago`:new Date(e).toLocaleDateString(void 0,{month:"short",day:"numeric"})}function se(e,o){const t=(e||"untitled").trim().replace(/[^a-zA-Z0-9._-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,64)||"untitled";return o.startsWith(".")?`${t}${o}`:`${t}.${o}`}async function ie(e){const o=await e.arrayBuffer();await k("blobs",{id:"pending_pdf",name:e.name,type:e.type||"application/pdf",bytes:o,ts:Date.now()})}async function ce(){try{const e=await M("blobs","pending_pdf");return await A("blobs","pending_pdf"),!e||!e.bytes||Date.now()-(e.ts||0)>3e5?null:new File([e.bytes],e.name||"document.pdf",{type:e.type||"application/pdf"})}catch{return null}}function y(e,o=14){const t=H(e);return t.setAttribute("width",String(o)),t.setAttribute("height",String(o)),t.setAttribute("stroke-width","1.75"),t.outerHTML}function g(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}const P=[{id:"docs",label:"Docs",href:"/docs/",icon:I},{id:"sheets",label:"Sheets",href:"/sheets/",icon:z},{id:"slides",label:"Slides",href:"/slides/",icon:j},{id:"pdf",label:"PDF",href:"/pdf/",icon:q},{id:"notes",label:"Stylus",href:"https://stylus.xicae.dev/",icon:U,external:!0},{id:"vault",label:"Vault",href:"/vault/",icon:F}];let E=null;function le(e,o="info"){E||(E=document.createElement("div"),E.className="wo-toast-stack",document.body.appendChild(E));const t=document.createElement("div");t.className=`wo-toast ${o==="ok"?"is-ok":o==="err"?"is-err":""}`,t.textContent=e,E.appendChild(t),setTimeout(()=>{t.style.opacity="0",t.style.transition="opacity 160ms ease",setTimeout(()=>t.remove(),180)},2400)}let S=null;function L(){S&&(S.remove(),S=null)}document.addEventListener("click",e=>{S&&!S.contains(e.target)&&L()});function Z(e,o){const t=S?.dataset.anchor===(e.id||e.textContent||"");if(L(),t)return;const n=document.createElement("div");n.className="wo-menu",n.dataset.anchor=e.id||e.textContent||"";for(const l of o){if(l.divider){const u=document.createElement("div");u.className="wo-menu-divider",n.appendChild(u);continue}if(l.heading){const u=document.createElement("div");u.className="wo-menu-label",u.textContent=l.heading,n.appendChild(u);continue}const i=document.createElement("button");i.type="button",i.className="wo-menu-item",l.danger&&(i.style.color="#fda4af"),i.innerHTML=`<span class="wo-menu-item-left">${l.icon?y(l.icon,13):""}<span>${g(l.label||"")}</span></span>${l.hint?`<span class="wo-kbd">${g(l.hint)}</span>`:""}`,i.addEventListener("click",u=>{u.stopPropagation(),L(),l.onClick?.()}),n.appendChild(i)}document.body.appendChild(n);const a=e.getBoundingClientRect(),r=n.offsetWidth,s=Math.max(8,Math.min(window.innerWidth-r-8,a.right-r)),p=Math.min(window.innerHeight-n.offsetHeight-8,a.bottom+6);n.style.left=`${s}px`,n.style.top=`${Math.max(8,p)}px`,S=n}function de(e=[],o=[]){const t=window,n=[{name:"weboffice_list_apps",description:"List WebOffice modules and saved documents.",annotations:{readOnlyHint:!0},inputSchema:{type:"object",properties:{}},execute:async()=>{const[r,s,p,l]=await Promise.all([v.docs.list(),v.workbooks.list(),v.decks.list(),v.notes.list()]);return{apps:["/docs/","/sheets/","/slides/","/pdf/","/notes/","/vault/"],counts:{docs:r.length,workbooks:s.length,decks:p.length,notes:l.length},documents:r.slice(0,20).map(i=>({id:i.id,title:i.title,updatedAt:i.updatedAt}))}}},{name:"weboffice_open_app",description:"Navigate to a WebOffice module.",inputSchema:{type:"object",required:["app"],properties:{app:{type:"string",enum:["docs","sheets","slides","pdf","notes","vault"]}}},execute:r=>{const s=String(r.app||"docs");return["docs","sheets","slides","pdf","notes","vault"].includes(s)?(window.location.href=`/${s}/`,{ok:!0,navigatingTo:`/${s}/`}):{ok:!1,error:"Invalid app"}}},...e],a=[{uri:"xicae://weboffice/docs",name:"WebOffice Documents",description:"Workspace documents.",mimeType:"application/json",read:async()=>JSON.stringify(await v.docs.list(),null,2)},...o];t.__XICAE_MCP__?.registerSiteTools?t.__XICAE_MCP__.registerSiteTools(n):t.__XICAE_PENDING_SITE_TOOLS__=[...t.__XICAE_PENDING_SITE_TOOLS__||[],...n],t.__XICAE_MCP__?.registerSiteResources?t.__XICAE_MCP__.registerSiteResources(a):t.__XICAE_PENDING_SITE_RESOURCES__=[...t.__XICAE_PENDING_SITE_RESOURCES__||[],...a]}function ue(){const e=document.createElement("footer");return e.className="xicae-footer",e.innerHTML=`
    <div class="xicae-footer-inner">
      <div class="xicae-footer-grid">
        <div>
          <a href="/" class="xicae-footer-brand">
            <img src="/favicon.svg" alt="Xicae" width="24" height="24" />
            <span>XICAE</span>
          </a>
          <p class="xicae-footer-motto">In the name of Allah, the Most Gracious, the Most Merciful.</p>
        </div>
        <div class="xicae-footer-col">
          <h4>Platforms</h4>
          <ul>
            <li><a href="https://xicae.com" target="_blank" rel="noopener">xicae.com &rarr;</a></li>
            <li><a href="https://xicae.org" target="_blank" rel="noopener">xicae.org &rarr;</a></li>
            <li><a href="https://xicae.dev" target="_blank" rel="noopener">xicae.dev &rarr;</a></li>
          </ul>
        </div>
        <div class="xicae-footer-col">
          <h4>Company</h4>
          <ul>
            <li><a href="https://xicae.com/about" target="_blank" rel="noopener">About Us</a></li>
            <li><a href="mailto:care@xicae.com">care@xicae.com</a></li>
          </ul>
        </div>
        <div class="xicae-footer-col">
          <h4>Legal</h4>
          <ul>
            <li><a href="https://xicae.com/privacy" target="_blank" rel="noopener">Privacy Policy</a></li>
            <li><a href="https://xicae.com/terms" target="_blank" rel="noopener">Terms of Service</a></li>
          </ul>
        </div>
      </div>
      <div class="xicae-footer-bottom">
        <span>&copy; 2026 Xicae. All rights reserved.</span>
        <span>Thanks For your time</span>
      </div>
    </div>
  `,e}async function pe(e){await G();const o=document.createElement("div");o.className=e.scrollable?"wo-app-scroll":"wo-app",document.body.innerHTML="",document.body.appendChild(o);const t=()=>{const s=document.querySelector('.wo-modal-backdrop[data-kind="cmd"]');if(s){s.remove();return}const p=P.map(d=>({id:`nav-${d.id}`,group:"Workspace",label:`Open ${d.label}`,icon:d.icon,run:()=>{window.location.href=d.href}}));p.unshift({id:"nav-home",group:"Workspace",label:"WebOffice Hub",icon:W,run:()=>{window.location.href="/"}});const l=[...e.commands?.()||[],...p],i=document.createElement("div");i.className="wo-modal-backdrop",i.dataset.kind="cmd",i.innerHTML=`
      <div class="wo-modal" role="dialog" aria-label="Command palette">
        <div class="wo-cmd-input-row">
          ${y(D,16)}
          <input class="wo-cmd-input" id="woCmdInput" type="text" placeholder="Search commands, templates, or apps..." autocomplete="off" />
          <span class="wo-kbd">Esc</span>
        </div>
        <div class="wo-cmd-list" id="woCmdList"></div>
      </div>
    `,document.body.appendChild(i);const u=i.querySelector("#woCmdInput"),c=i.querySelector("#woCmdList");let f=l,m=0;const h=()=>{c.innerHTML=f.length?f.slice(0,40).map((d,w)=>`
          <button type="button" class="wo-cmd-row ${w===m?"is-selected":""}" data-idx="${w}">
            <span class="wo-cmd-row-main">
              ${d.icon?y(d.icon,14):""}
              <span>
                <span style="display:block;font-size:12.5px;font-weight:500;">${g(d.label)}</span>
                <span class="wo-cmd-row-sub">${g(d.group)}</span>
              </span>
            </span>
            ${d.hint?`<span class="wo-kbd">${g(d.hint)}</span>`:""}
          </button>`).join(""):'<div style="padding:22px;text-align:center;color:var(--ink-muted);font-size:12.5px;">No matching commands</div>',c.querySelectorAll(".wo-cmd-row").forEach(d=>{d.addEventListener("click",()=>{const w=f[Number(d.dataset.idx)];i.remove(),w?.run()})})};u.addEventListener("input",()=>{const d=u.value.trim().toLowerCase();f=d?l.filter(w=>`${w.label} ${w.group} ${w.hint||""}`.toLowerCase().includes(d)):l,m=0,h()}),u.addEventListener("keydown",d=>{if(d.key==="Escape")i.remove();else if(d.key==="ArrowDown")d.preventDefault(),m=Math.min(f.length-1,m+1),h();else if(d.key==="ArrowUp")d.preventDefault(),m=Math.max(0,m-1),h();else if(d.key==="Enter"&&f[m]){d.preventDefault();const w=f[m];i.remove(),w.run()}}),i.addEventListener("click",d=>{d.target===i&&i.remove()}),h(),setTimeout(()=>u.focus(),10)};let n=document.createElement("div"),a=null,r=()=>{};if(e.pillNav){const s=document.createElement("div");s.className="wo-pill-nav-wrap",s.innerHTML=`
      <header class="wo-pill-nav">
        <a href="/" class="wo-pill-brand">
          <span class="wo-pill-brand-mark">${y(I,14)}</span>
          <span><strong>weboffice</strong><span class="dim">.xicae</span></span>
        </a>
        <nav class="wo-pill-links" aria-label="Suite">
          ${P.map(p=>`<a href="${p.href}"${p.external?' target="_blank" rel="noopener"':""} class="wo-pill-link ${e.activeApp===p.id?"is-active":""}">${p.label}</a>`).join("")}
        </nav>
        <div class="wo-pill-actions" id="woTopbarRight">
          <button type="button" class="wo-icon-btn" id="woCmdBtn" title="Search (Ctrl+K)" aria-label="Command palette" style="border-radius:50%;">${y(D,14)}</button>
          <button type="button" class="wo-btn wo-btn-primary" id="woPrimaryCta">${g(e.primaryActionLabel||"Open")}</button>
        </div>
      </header>
    `,o.appendChild(s),n=s.querySelector("#woTopbarRight"),s.querySelector("#woCmdBtn")?.addEventListener("click",t),s.querySelector("#woPrimaryCta")?.addEventListener("click",()=>{e.onPrimaryAction?e.onPrimaryAction():window.location.href="/docs/"})}else if(!e.customHeader){const s=document.createElement("header");s.className="wo-topbar";const p=P.find(i=>i.id===e.activeApp)?.label||"";s.innerHTML=`
      <div class="wo-topbar-left">
        <a href="/" class="wo-back-btn" title="Back to WebOffice" aria-label="Back to WebOffice">${y(B,16)}</a>
        ${e.editableTitle?`<input id="woDocTitle" class="wo-doc-title" type="text" value="${g(e.title||"Untitled")}" aria-label="Document title" />
               ${p?`<span class="wo-module-badge">${g(p)}</span>`:""}`:`<div style="min-width:0;">
                 <div style="font-size:15px;font-weight:700;letter-spacing:-0.02em;color:var(--ink-bright);line-height:1.15;">${g(e.title||"WebOffice")}</div>
                 ${e.subtitle?`<div style="font-size:11.5px;color:var(--ink-muted);line-height:1.2;">${g(e.subtitle)}</div>`:""}
               </div>`}
      </div>
      <div class="wo-topbar-right" id="woTopbarRight">
        ${e.editableTitle?'<span class="wo-save-pill" id="woSavePill"><span class="wo-save-dot"></span><span class="wo-save-text" id="woSaveText">Saved</span></span>':""}
        <button type="button" class="wo-cmd-trigger" id="woCmdBtn" title="Command Palette (Ctrl+K)">
          ${y(D,12)}
          <span class="wo-kbd">⌘K</span>
        </button>
        ${e.exportMenu?`<button type="button" class="wo-btn wo-btn-primary" id="woExportBtn">${y(R,13)}<span>Export</span></button>`:""}
      </div>
    `,o.appendChild(s),n=s.querySelector("#woTopbarRight"),a=s.querySelector("#woDocTitle"),a&&e.onTitleChange&&a.addEventListener("input",()=>e.onTitleChange?.(a.value));const l=s.querySelector("#woExportBtn");l&&e.exportMenu&&l.addEventListener("click",i=>{i.stopPropagation(),Z(l,e.exportMenu())}),s.querySelector("#woCmdBtn")?.addEventListener("click",t),r=(i,u)=>{const c=s.querySelector("#woSavePill"),f=s.querySelector("#woSaveText");!c||!f||(c.classList.remove("is-saving","is-error"),i==="saving"&&c.classList.add("is-saving"),i==="error"&&c.classList.add("is-error"),f.textContent=u||(i==="saving"?"Saving...":i==="error"?"Error":"Saved"))}}return window.addEventListener("keydown",s=>{(s.ctrlKey||s.metaKey)&&s.key.toLowerCase()==="k"?(s.preventDefault(),t()):s.key==="Escape"&&L()}),{root:o,topbarRight:n,titleInput:a,setSaveState:r,openCommandPalette:t}}function fe(e){}export{B as C,R as D,I as F,j as P,D as S,z as T,v as a,ne as b,U as c,b as d,g as e,re as f,q as g,F as h,y as i,ue as j,J as k,ie as l,pe as m,ce as n,Z as o,ae as p,fe as q,de as r,se as s,le as t,O as u,Q as v,Y as w,ee as x,te as y,oe as z};
