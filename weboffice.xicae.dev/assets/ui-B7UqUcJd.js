(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))o(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const i of r.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&o(i)}).observe(document,{childList:!0,subtree:!0});function t(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(a){if(a.ep)return;a.ep=!0;const r=t(a);fetch(a.href,r)}})();/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N=(e,n,t=[])=>{const o=document.createElementNS("http://www.w3.org/2000/svg",e);return Object.keys(n).forEach(a=>{o.setAttribute(a,String(n[a]))}),t.length&&t.forEach(a=>{const r=N(...a);o.appendChild(r)}),o};var O=([e,n,t])=>N(e,n,t);/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H=["svg",b,[["path",{d:"m15 18-6-6 6-6"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B=["svg",b,[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["polyline",{points:"7 10 12 15 17 10"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R=["svg",b,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m3 15 2 2 4-4"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I=["svg",b,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M10 9H8"}],["path",{d:"M16 13H8"}],["path",{d:"M16 17H8"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q=["svg",b,[["rect",{width:"8",height:"5",x:"14",y:"17",rx:"1"}],["path",{d:"M10 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v2.5"}],["path",{d:"M20 17v-2a2 2 0 1 0-4 0v2"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F=["svg",b,[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W=["svg",b,[["path",{d:"M2 3h20"}],["path",{d:"M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"}],["path",{d:"m7 21 5-5 5 5"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D=["svg",b,[["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j=["svg",b,[["path",{d:"M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z"}],["path",{d:"M15 3v4a2 2 0 0 0 2 2h4"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U=["svg",b,[["path",{d:"M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"}]]],z="xicae_weboffice_v2",X=2,V=["docs","workbooks","decks","notes","blobs"];let S=null;const A={docs:new Map,workbooks:new Map,decks:new Map,notes:new Map,blobs:new Map};function L(){return S||(typeof indexedDB>"u"?(S=Promise.resolve(null),S):(S=new Promise(e=>{try{const n=indexedDB.open(z,X);n.onupgradeneeded=()=>{const t=n.result;for(const o of V)t.objectStoreNames.contains(o)||t.createObjectStore(o,{keyPath:"id"})},n.onsuccess=()=>e(n.result),n.onerror=()=>e(null),n.onblocked=()=>e(null)}catch{e(null)}}),S))}function K(e){const n=typeof crypto<"u"&&typeof crypto.randomUUID=="function"?crypto.randomUUID().slice(0,8):Math.random().toString(36).slice(2,10);return`${e}_${Date.now().toString(36)}_${n}`}async function M(e){const n=await L();return n?new Promise(t=>{try{const a=n.transaction(e,"readonly").objectStore(e).getAll();a.onsuccess=()=>{const r=a.result||[];t(r.sort((i,c)=>(c.updatedAt||0)-(i.updatedAt||0)))},a.onerror=()=>t([])}catch{t([])}}):Array.from(A[e].values()).sort((t,o)=>o.updatedAt-t.updatedAt)}async function _(e,n){const t=await L();return t?new Promise(o=>{try{const r=t.transaction(e,"readonly").objectStore(e).get(n);r.onsuccess=()=>o(r.result||null),r.onerror=()=>o(null)}catch{o(null)}}):A[e].get(n)||null}async function h(e,n){const t=await L();return A[e].set(n.id,n),t?new Promise((o,a)=>{try{const r=t.transaction(e,"readwrite");r.objectStore(e).put(n),r.oncomplete=()=>o(n),r.onerror=()=>a(r.error||new Error("IndexedDB write failed"))}catch(r){a(r)}}):n}async function E(e,n){A[e].delete(n);const t=await L();if(t)return new Promise(o=>{try{const a=t.transaction(e,"readwrite");a.objectStore(e).delete(n),a.oncomplete=()=>o(),a.onerror=()=>o()}catch{o()}})}let T=!1;async function G(){if(!(T||typeof localStorage>"u")){T=!0;try{if(localStorage.getItem("weboffice_migrated_v2")==="1")return;const n=localStorage.getItem("weboffice_docs_v1");if(n){const o=JSON.parse(n);if(Array.isArray(o))for(const a of o){if(!a||typeof a!="object")continue;const r={id:String(a.id||K("doc")),title:String(a.title||"Untitled Document"),html:String(a.html||""),markdown:String(a.markdown||""),pageSize:a.pageSize==="letter"?"letter":"a4",fontFamily:"sans",preset:a.preset,comments:[],snapshots:[],createdAt:Number(a.updatedAt||Date.now()),updatedAt:Number(a.updatedAt||Date.now())};await h("docs",r)}}const t=localStorage.getItem("weboffice_workbook_v1");if(t){const o=JSON.parse(t);if(o&&Array.isArray(o.sheets)){const a=o.sheets.map((r,i)=>{const c={},d=Array.isArray(r.matrix)?r.matrix:[];return d.forEach((s,u)=>{Array.isArray(s)&&s.forEach((f,m)=>{f!==""&&f!==null&&f!==void 0&&(c[`${J(m)}${u+1}`]=String(f))})}),{id:String(r.id||`sheet-${i+1}`),name:String(r.name||`Sheet ${i+1}`),rows:Math.max(40,d.length+10),cols:Math.max(16,(d[0]?.length||0)+4),cells:c,styles:{},colWidths:{},freezeRow:!0,freezeCol:!1,rules:[]}});await h("workbooks",{id:"wb_legacy",title:String(o.title||"Migrated Workbook"),activeSheetId:String(o.activeSheetId||a[0]?.id||"sheet-1"),sheets:a,createdAt:Number(o.updatedAt||Date.now()),updatedAt:Number(o.updatedAt||Date.now())})}}localStorage.setItem("weboffice_migrated_v2","1")}catch{}}}function J(e){let n=e+1,t="";for(;n>0;){const o=(n-1)%26;t=String.fromCharCode(65+o)+t,n=Math.floor((n-o)/26)}return t}const p={docs:{list:()=>M("docs"),get:e=>_("docs",e),save:e=>h("docs",{...e,updatedAt:Date.now()}),delete:e=>E("docs",e)},workbooks:{list:()=>M("workbooks"),get:e=>_("workbooks",e),save:e=>h("workbooks",{...e,updatedAt:Date.now()}),delete:e=>E("workbooks",e)},decks:{list:()=>M("decks"),get:e=>_("decks",e),save:e=>h("decks",{...e,updatedAt:Date.now()}),delete:e=>E("decks",e)},notes:{list:()=>M("notes"),get:e=>_("notes",e),save:e=>h("notes",{...e,updatedAt:Date.now()}),delete:e=>E("notes",e)}};async function Q(){const[e,n,t,o]=await Promise.all([p.docs.list(),p.workbooks.list(),p.decks.list(),p.notes.list()]);return{version:2,exportedAt:new Date().toISOString(),docs:e,workbooks:n,decks:t,notes:o}}async function Y(e,n=!1){if(n){const[o,a,r,i]=await Promise.all([p.docs.list(),p.workbooks.list(),p.decks.list(),p.notes.list()]);await Promise.all([...o.map(c=>p.docs.delete(c.id)),...a.map(c=>p.workbooks.delete(c.id)),...r.map(c=>p.decks.delete(c.id)),...i.map(c=>p.notes.delete(c.id))])}let t=0;for(const o of e.docs||[])await h("docs",o),t++;for(const o of e.workbooks||[])await h("workbooks",o),t++;for(const o of e.decks||[])await h("decks",o),t++;for(const o of e.notes||[])await h("notes",o),t++;return{count:t}}async function ee(){if(typeof navigator>"u"||!navigator.storage?.getDirectory)return[];try{const e=await navigator.storage.getDirectory(),n=[];for await(const[t,o]of e)if(o.kind==="file"){const a=await o.getFile();n.push({name:t,size:a.size})}return n.sort((t,o)=>t.name.localeCompare(o.name))}catch{return[]}}async function te(e){if(!e||e.includes("..")||e.includes("/")||e.includes("\\"))return null;try{return await(await(await navigator.storage.getDirectory()).getFileHandle(e)).getFile()}catch{return null}}async function oe(e){if(!e||e.includes("..")||e.includes("/")||e.includes("\\"))return!1;try{return await(await navigator.storage.getDirectory()).removeEntry(e),!0}catch{return!1}}function ne(e,n){const t=URL.createObjectURL(e),o=document.createElement("a");o.href=t,o.download=n,o.style.display="none",document.body.appendChild(o),o.click(),setTimeout(()=>{o.remove(),URL.revokeObjectURL(t)},2e3)}function ae(e){return e<1024?`${e} B`:e<1024*1024?`${(e/1024).toFixed(1)} KB`:e<1024*1024*1024?`${(e/1048576).toFixed(1)} MB`:`${(e/1073741824).toFixed(2)} GB`}function re(e){const n=Math.max(0,Date.now()-e),t=Math.floor(n/1e3);if(t<10)return"just now";if(t<60)return`${t}s ago`;const o=Math.floor(t/60);if(o<60)return`${o}m ago`;const a=Math.floor(o/60);return a<24?`${a}h ago`:new Date(e).toLocaleDateString(void 0,{month:"short",day:"numeric"})}function ie(e,n){const t=(e||"untitled").trim().replace(/[^a-zA-Z0-9._-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,64)||"untitled";return n.startsWith(".")?`${t}${n}`:`${t}.${n}`}async function se(e){const n=await e.arrayBuffer();await h("blobs",{id:"pending_pdf",name:e.name,type:e.type||"application/pdf",bytes:n,ts:Date.now()})}async function ce(){try{const e=await _("blobs","pending_pdf");return await E("blobs","pending_pdf"),!e||!e.bytes||Date.now()-(e.ts||0)>3e5?null:new File([e.bytes],e.name||"document.pdf",{type:e.type||"application/pdf"})}catch{return null}}function y(e,n=14){const t=O(e);return t.setAttribute("width",String(n)),t.setAttribute("height",String(n)),t.setAttribute("stroke-width","1.75"),t.outerHTML}function g(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}const P=[{id:"docs",label:"Docs",href:"/docs/",icon:I},{id:"sheets",label:"Sheets",href:"/sheets/",icon:U},{id:"slides",label:"Slides",href:"/slides/",icon:W},{id:"pdf",label:"PDF",href:"/pdf/",icon:R},{id:"notes",label:"Stylus",href:"https://stylus.xicae.dev/",icon:j,external:!0},{id:"vault",label:"Vault",href:"/vault/",icon:q}];let x=null;function le(e,n="info"){x||(x=document.createElement("div"),x.className="wo-toast-stack",document.body.appendChild(x));const t=document.createElement("div");t.className=`wo-toast ${n==="ok"?"is-ok":n==="err"?"is-err":""}`,t.textContent=e,x.appendChild(t),setTimeout(()=>{t.style.opacity="0",t.style.transition="opacity 160ms ease",setTimeout(()=>t.remove(),180)},2400)}let k=null;function $(){k&&(k.remove(),k=null)}document.addEventListener("click",e=>{k&&!k.contains(e.target)&&$()});function Z(e,n){const t=k?.dataset.anchor===(e.id||e.textContent||"");if($(),t)return;const o=document.createElement("div");o.className="wo-menu",o.dataset.anchor=e.id||e.textContent||"";for(const d of n){if(d.divider){const u=document.createElement("div");u.className="wo-menu-divider",o.appendChild(u);continue}if(d.heading){const u=document.createElement("div");u.className="wo-menu-label",u.textContent=d.heading,o.appendChild(u);continue}const s=document.createElement("button");s.type="button",s.className="wo-menu-item",d.danger&&(s.style.color="#fda4af"),s.innerHTML=`<span class="wo-menu-item-left">${d.icon?y(d.icon,13):""}<span>${g(d.label||"")}</span></span>${d.hint?`<span class="wo-kbd">${g(d.hint)}</span>`:""}`,s.addEventListener("click",u=>{u.stopPropagation(),$(),d.onClick?.()}),o.appendChild(s)}document.body.appendChild(o);const a=e.getBoundingClientRect(),r=o.offsetWidth,i=Math.max(8,Math.min(window.innerWidth-r-8,a.right-r)),c=Math.min(window.innerHeight-o.offsetHeight-8,a.bottom+6);o.style.left=`${i}px`,o.style.top=`${Math.max(8,c)}px`,k=o}function de(e=[],n=[]){const t=window,o=[{name:"weboffice_list_apps",description:"List WebOffice modules and saved documents.",annotations:{readOnlyHint:!0},inputSchema:{type:"object",properties:{}},execute:async()=>{const[r,i,c,d]=await Promise.all([p.docs.list(),p.workbooks.list(),p.decks.list(),p.notes.list()]);return{apps:["/docs/","/sheets/","/slides/","/pdf/","/notes/","/vault/"],counts:{docs:r.length,workbooks:i.length,decks:c.length,notes:d.length},documents:r.slice(0,20).map(s=>({id:s.id,title:s.title,updatedAt:s.updatedAt}))}}},{name:"weboffice_open_app",description:"Navigate to a WebOffice module.",inputSchema:{type:"object",required:["app"],properties:{app:{type:"string",enum:["docs","sheets","slides","pdf","notes","vault"]}}},execute:r=>{const i=String(r.app||"docs");return["docs","sheets","slides","pdf","notes","vault"].includes(i)?(window.location.href=`/${i}/`,{ok:!0,navigatingTo:`/${i}/`}):{ok:!1,error:"Invalid app"}}},...e],a=[{uri:"xicae://weboffice/docs",name:"WebOffice Documents",description:"Workspace documents.",mimeType:"application/json",read:async()=>JSON.stringify(await p.docs.list(),null,2)},...n];t.__XICAE_MCP__?.registerSiteTools?t.__XICAE_MCP__.registerSiteTools(o):t.__XICAE_PENDING_SITE_TOOLS__=[...t.__XICAE_PENDING_SITE_TOOLS__||[],...o],t.__XICAE_MCP__?.registerSiteResources?t.__XICAE_MCP__.registerSiteResources(a):t.__XICAE_PENDING_SITE_RESOURCES__=[...t.__XICAE_PENDING_SITE_RESOURCES__||[],...a]}function ue(){const e=document.createElement("footer");return e.className="xicae-footer",e.innerHTML=`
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
  `,e}async function pe(e){await G();const n=document.createElement("div");n.className=e.scrollable?"wo-app-scroll":"wo-app",document.body.innerHTML="",document.body.appendChild(n);const t=()=>{const i=document.querySelector('.wo-modal-backdrop[data-kind="cmd"]');if(i){i.remove();return}const c=P.map(l=>({id:`nav-${l.id}`,group:"Workspace",label:`Open ${l.label}`,icon:l.icon,run:()=>{window.location.href=l.href}}));c.unshift({id:"nav-home",group:"Workspace",label:"WebOffice Hub",icon:F,run:()=>{window.location.href="/"}});const d=[...e.commands?.()||[],...c],s=document.createElement("div");s.className="wo-modal-backdrop",s.dataset.kind="cmd",s.innerHTML=`
      <div class="wo-modal" role="dialog" aria-label="Command palette">
        <div class="wo-cmd-input-row">
          ${y(D,16)}
          <input class="wo-cmd-input" id="woCmdInput" type="text" placeholder="Search commands, templates, or apps..." autocomplete="off" />
          <span class="wo-kbd">Esc</span>
        </div>
        <div class="wo-cmd-list" id="woCmdList"></div>
      </div>
    `,document.body.appendChild(s);const u=s.querySelector("#woCmdInput"),f=s.querySelector("#woCmdList");let m=d,v=0;const C=()=>{f.innerHTML=m.length?m.slice(0,40).map((l,w)=>`
          <button type="button" class="wo-cmd-row ${w===v?"is-selected":""}" data-idx="${w}">
            <span class="wo-cmd-row-main">
              ${l.icon?y(l.icon,14):""}
              <span>
                <span style="display:block;font-size:12.5px;font-weight:500;">${g(l.label)}</span>
                <span class="wo-cmd-row-sub">${g(l.group)}</span>
              </span>
            </span>
            ${l.hint?`<span class="wo-kbd">${g(l.hint)}</span>`:""}
          </button>`).join(""):'<div style="padding:22px;text-align:center;color:var(--ink-muted);font-size:12.5px;">No matching commands</div>',f.querySelectorAll(".wo-cmd-row").forEach(l=>{l.addEventListener("click",()=>{const w=m[Number(l.dataset.idx)];s.remove(),w?.run()})})};u.addEventListener("input",()=>{const l=u.value.trim().toLowerCase();m=l?d.filter(w=>`${w.label} ${w.group} ${w.hint||""}`.toLowerCase().includes(l)):d,v=0,C()}),u.addEventListener("keydown",l=>{if(l.key==="Escape")s.remove();else if(l.key==="ArrowDown")l.preventDefault(),v=Math.min(m.length-1,v+1),C();else if(l.key==="ArrowUp")l.preventDefault(),v=Math.max(0,v-1),C();else if(l.key==="Enter"&&m[v]){l.preventDefault();const w=m[v];s.remove(),w.run()}}),s.addEventListener("click",l=>{l.target===s&&s.remove()}),C(),setTimeout(()=>u.focus(),10)};let o=document.createElement("div"),a=null,r=()=>{};if(e.pillNav){const i=document.createElement("div");i.className="wo-pill-nav-wrap",i.innerHTML=`
      <header class="wo-pill-nav">
        <a href="/" class="wo-pill-brand">
          <span class="wo-pill-brand-mark">${y(I,14)}</span>
          <span><strong>weboffice</strong><span class="dim">.xicae</span></span>
        </a>
        <nav class="wo-pill-links" aria-label="Suite">
          ${P.map(c=>`<a href="${c.href}"${c.external?' target="_blank" rel="noopener"':""} class="wo-pill-link ${e.activeApp===c.id?"is-active":""}">${c.label}</a>`).join("")}
        </nav>
        <div class="wo-pill-actions" id="woTopbarRight">
          <button type="button" class="wo-icon-btn" id="woCmdBtn" title="Search (Ctrl+K)" aria-label="Command palette" style="border-radius:50%;">${y(D,14)}</button>
          <button type="button" class="wo-btn wo-btn-primary" id="woPrimaryCta">${g(e.primaryActionLabel||"Open")}</button>
        </div>
      </header>
    `,n.appendChild(i),o=i.querySelector("#woTopbarRight"),i.querySelector("#woCmdBtn")?.addEventListener("click",t),i.querySelector("#woPrimaryCta")?.addEventListener("click",()=>{e.onPrimaryAction?e.onPrimaryAction():window.location.href="/docs/"})}else if(!e.customHeader){const i=document.createElement("header");i.className="wo-topbar";const c=P.find(s=>s.id===e.activeApp)?.label||"";i.innerHTML=`
      <div class="wo-topbar-left">
        <a href="/" class="wo-back-btn" title="Back to WebOffice" aria-label="Back to WebOffice">${y(H,16)}</a>
        ${e.editableTitle?`<input id="woDocTitle" class="wo-doc-title" type="text" value="${g(e.title||"Untitled")}" aria-label="Document title" />
               ${c?`<span class="wo-module-badge">${g(c)}</span>`:""}`:`<div style="min-width:0;">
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
        ${e.exportMenu?`<button type="button" class="wo-btn wo-btn-primary" id="woExportBtn">${y(B,13)}<span>Export</span></button>`:""}
      </div>
    `,n.appendChild(i),o=i.querySelector("#woTopbarRight"),a=i.querySelector("#woDocTitle"),a&&e.onTitleChange&&a.addEventListener("input",()=>e.onTitleChange?.(a.value));const d=i.querySelector("#woExportBtn");d&&e.exportMenu&&d.addEventListener("click",s=>{s.stopPropagation(),Z(d,e.exportMenu())}),i.querySelector("#woCmdBtn")?.addEventListener("click",t),r=(s,u)=>{const f=i.querySelector("#woSavePill"),m=i.querySelector("#woSaveText");!f||!m||(f.classList.remove("is-saving","is-error"),s==="saving"&&f.classList.add("is-saving"),s==="error"&&f.classList.add("is-error"),m.textContent=u||(s==="saving"?"Saving...":s==="error"?"Error":"Saved"))}}return window.addEventListener("keydown",i=>{(i.ctrlKey||i.metaKey)&&i.key.toLowerCase()==="k"?(i.preventDefault(),t()):i.key==="Escape"&&$()}),{root:n,topbarRight:o,titleInput:a,setSaveState:r,openCommandPalette:t}}function fe(e){}export{H as C,B as D,I as F,W as P,D as S,U as T,p as a,ne as b,j as c,b as d,g as e,re as f,R as g,q as h,y as i,ue as j,J as k,se as l,pe as m,ce as n,Z as o,ae as p,fe as q,de as r,ie as s,le as t,K as u,Q as v,Y as w,ee as x,te as y,oe as z};
