import{d as D,m as T,i as o,C as j,D as E,S as M,j as O,q as I,v as H,b as L,t as c,w as N,r as W,a as n,x as F,F as P,T as U,P as J,c as V,e as u,f as _,u as G,p as X,y as K,z as Q}from"./ui-Dmoy8bWX.js";import{U as Y}from"./upload-Dwoz2Bdp.js";import{C as Z}from"./copy-DYHNjtmy.js";import{T as C}from"./trash-2-IKYulgAf.js";/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tt=["svg",D,[["path",{d:"M15 3h6v6"}],["path",{d:"M10 14 21 3"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q=["svg",D,[["path",{d:"M13.234 20.252 21 12.3"}],["path",{d:"m16 6-8.414 8.586a2 2 0 0 0 0 2.828 2 2 0 0 0 2.828 0l8.414-8.586a4 4 0 0 0 0-5.656 4 4 0 0 0-5.656 0l-8.415 8.585a6 6 0 1 0 8.486 8.486"}]]];async function et(){const h=await T({activeApp:"vault",scrollable:!0,customHeader:!0}),$=document.createElement("style");$.textContent=`
    .vt-wrap { width: 100%; max-width: 980px; margin: 0 auto; padding: 28px 20px 80px; display: flex; flex-direction: column; gap: 22px; }
    .vt-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }
    .vt-header-left { display: flex; align-items: center; gap: 14px; }
    .vt-h1 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.03em; color: var(--ink-bright); line-height: 1.15; }
    .vt-sub { margin: 2px 0 0; font-size: 12.5px; color: var(--ink-muted); }
    .vt-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .vt-search-box { flex: 1; min-width: 200px; display: flex; align-items: center; gap: 8px; height: 38px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-pill-grad); box-shadow: var(--border-rim); }
    .vt-search-box input { flex: 1; min-width: 0; background: transparent; border: none; outline: none; font-size: 12.5px; color: var(--ink); }
    .vt-chips { display: flex; align-items: center; gap: 3px; padding: 4px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-pill-grad); box-shadow: var(--border-rim); }
    .vt-chip { height: 28px; padding: 0 13px; border-radius: 999px; font-size: 12px; font-weight: 500; color: var(--ink-secondary); transition: background var(--t-fast), color var(--t-fast); }
    .vt-chip:hover { color: var(--ink-bright); }
    .vt-chip.is-active { background: var(--bg-pill-hover); color: var(--ink-bright); box-shadow: inset 0 0 0 1px var(--border-strong), var(--border-rim); }
    .vt-table { border: 1px solid var(--border); border-radius: 20px; background: var(--bg-surface-grad); box-shadow: var(--shadow-stack); overflow: hidden; }
    .vt-row { display: grid; grid-template-columns: 1fr 96px 104px auto; align-items: center; gap: 12px; padding: 13px 18px; border-bottom: 1px solid var(--border); transition: background var(--t-fast); }
    .vt-row:last-child { border-bottom: none; }
    .vt-row:hover { background: var(--bg-hover); }
    .vt-row-main { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .vt-row-main svg { color: var(--ink-bright); flex-shrink: 0; }
    .vt-row-title { font-size: 13.5px; font-weight: 600; color: var(--ink-bright); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .vt-row-tag { font-family: var(--font-mono); font-size: 10px; letter-spacing: 0.06em; color: var(--ink-secondary); text-transform: uppercase; }
    .vt-row-time { font-family: var(--font-mono); font-size: 11px; color: var(--ink-muted); }
    .vt-actions { display: flex; align-items: center; gap: 4px; }
    .vt-sec { font-family: var(--font-mono); font-size: 10.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-muted); display: flex; align-items: center; gap: 6px; padding-left: 4px; margin-top: 6px; }
    @media (max-width: 640px) {
      .vt-row { grid-template-columns: 1fr auto; padding: 12px 14px; }
      .vt-row-tag, .vt-row-time { display: none; }
    }
  `,document.head.appendChild($);const a=document.createElement("main");a.className="vt-wrap",a.innerHTML=`
    <header class="vt-header">
      <div class="vt-header-left">
        <a href="/" class="wo-back-btn" aria-label="Back to WebOffice">${o(j,16)}</a>
        <div>
          <h1 class="vt-h1">Vault</h1>
          <p class="vt-sub" id="vtCount">Documents &amp; Archive</p>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="wo-btn" id="vtRestoreBtn" style="height:34px;padding:0 14px;">${o(Y,13)}<span>Restore</span></button>
        <button type="button" class="wo-btn wo-btn-primary" id="vtBackupBtn" style="height:34px;padding:0 16px;">${o(E,13)}<span>Backup</span></button>
        <input type="file" id="vtRestoreInput" accept=".json,application/json" class="hidden" />
      </div>
    </header>

    <div class="vt-toolbar">
      <div class="vt-search-box">
        <span style="color:var(--ink-muted);display:flex;">${o(M,14)}</span>
        <input type="text" id="vtSearch" placeholder="Search documents, sheets, and decks…" />
      </div>
      <div class="vt-chips" id="vtChips">
        <button type="button" class="vt-chip is-active" data-f="all">All</button>
        <button type="button" class="vt-chip" data-f="docs">Docs</button>
        <button type="button" class="vt-chip" data-f="workbooks">Sheets</button>
        <button type="button" class="vt-chip" data-f="decks">Slides</button>
      </div>
    </div>

    <div class="vt-table" id="vtList"></div>

    <div id="vtAttachWrap" class="hidden" style="display:flex;flex-direction:column;gap:10px;">
      <div class="vt-sec">${o(q,12)}<span>Attachments</span></div>
      <div class="vt-table" id="vtAttach"></div>
    </div>
  `,h.root.appendChild(a),h.root.appendChild(O()),I(h.root);let b="all",f="";const g=a.querySelector("#vtList"),S=a.querySelector("#vtAttachWrap"),m=a.querySelector("#vtAttach"),B=a.querySelector("#vtCount");async function r(){const[e,i,l,d,v]=await Promise.all([n.docs.list(),n.workbooks.list(),n.decks.list(),n.notes.list(),F()]),x=e.length+i.length+l.length+d.length;B.textContent=x?`${x} ${x===1?"document":"documents"}`:"Archive";const w=[...e.map(t=>({id:t.id,kind:"docs",label:"Doc",title:t.title,updatedAt:t.updatedAt,href:`/docs/?id=${encodeURIComponent(t.id)}`,icon:P,raw:t})),...i.map(t=>({id:t.id,kind:"workbooks",label:"Sheet",title:t.title,updatedAt:t.updatedAt,href:`/sheets/?id=${encodeURIComponent(t.id)}`,icon:U,raw:t})),...l.map(t=>({id:t.id,kind:"decks",label:"Deck",title:t.title,updatedAt:t.updatedAt,href:`/slides/?id=${encodeURIComponent(t.id)}`,icon:J,raw:t})),...d.map(t=>({id:t.id,kind:"notes",label:"Legacy Note",title:t.title,updatedAt:t.updatedAt,href:"/notes/",icon:V,raw:t}))].filter(t=>b==="all"||t.kind===b).filter(t=>!f||t.title.toLowerCase().includes(f)).sort((t,s)=>s.updatedAt-t.updatedAt);g.innerHTML=w.length?w.map(t=>`
        <div class="vt-row">
          <a class="vt-row-main" href="${t.href}">
            ${o(t.icon,15)}
            <span class="vt-row-title">${u(t.title)}</span>
          </a>
          <span class="vt-row-tag">${t.label}</span>
          <span class="vt-row-time">${_(t.updatedAt)}</span>
          <div class="vt-actions">
            <a class="wo-icon-btn" href="${t.href}" title="Open">${o(tt,13)}</a>
            <button type="button" class="wo-icon-btn" data-dup="${t.kind}:${t.id}" title="Duplicate">${o(Z,13)}</button>
            <button type="button" class="wo-icon-btn" data-del="${t.kind}:${t.id}" title="Delete">${o(C,13)}</button>
          </div>
        </div>`).join(""):'<div style="padding:38px 20px;text-align:center;color:var(--ink-muted);font-size:13px;">No items found.</div>',g.querySelectorAll("[data-dup]").forEach(t=>{t.addEventListener("click",async()=>{const[s,k]=(t.dataset.dup||"").split(":"),y=w.find(A=>A.kind===s&&A.id===k);if(!y)return;const z={...y.raw,id:G(s.slice(0,3)),title:`${y.title} (Copy)`,updatedAt:Date.now()};await n[s].save(z),c("Duplicated","ok"),r()})}),g.querySelectorAll("[data-del]").forEach(t=>{t.addEventListener("click",async()=>{const[s,k]=(t.dataset.del||"").split(":");await n[s].delete(k),c("Removed","ok"),r()})}),v.length?(S.classList.remove("hidden"),m.innerHTML=v.map(t=>`
        <div class="vt-row">
          <div class="vt-row-main">
            ${o(q,14)}
            <span class="vt-row-title mono">${u(t.name)}</span>
          </div>
          <span class="vt-row-tag">File</span>
          <span class="vt-row-time">${X(t.size)}</span>
          <div class="vt-actions">
            <button type="button" class="wo-icon-btn" data-att-dl="${u(t.name)}" title="Download">${o(E,13)}</button>
            <button type="button" class="wo-icon-btn" data-att-del="${u(t.name)}" title="Delete">${o(C,13)}</button>
          </div>
        </div>`).join(""),m.querySelectorAll("[data-att-dl]").forEach(t=>{t.addEventListener("click",async()=>{const s=await K(t.dataset.attDl||"");s&&L(s,s.name)})}),m.querySelectorAll("[data-att-del]").forEach(t=>{t.addEventListener("click",async()=>{await Q(t.dataset.attDel||""),r()})})):S.classList.add("hidden")}a.querySelector("#vtSearch")?.addEventListener("input",e=>{f=e.target.value.trim().toLowerCase(),r()}),a.querySelectorAll("#vtChips .vt-chip").forEach(e=>{e.addEventListener("click",()=>{b=e.dataset.f||"all",a.querySelectorAll("#vtChips .vt-chip").forEach(i=>i.classList.toggle("is-active",i===e)),r()})}),a.querySelector("#vtBackupBtn")?.addEventListener("click",async()=>{const e=await H(),i=new Blob([JSON.stringify(e,null,2)],{type:"application/json"});L(i,`weboffice-backup-${new Date().toISOString().slice(0,10)}.json`),c("Backup exported","ok")});const R=a.querySelector("#vtRestoreBtn"),p=a.querySelector("#vtRestoreInput");R.addEventListener("click",()=>p.click()),p.addEventListener("change",async()=>{const e=p.files?.[0];if(e)try{const i=JSON.parse(await e.text()),{count:l,copies:d,skipped:v}=await N(i,!1);c(`Restored ${l} · ${d} copies · ${v} unchanged`,"ok"),r()}catch{c("Restore failed. Check the backup and available storage.","err")}finally{p.value=""}}),W([{name:"weboffice_vault_stats",description:"Get workspace document counts.",annotations:{readOnlyHint:!0},inputSchema:{type:"object",properties:{}},execute:async()=>{const[e,i,l,d]=await Promise.all([n.docs.list(),n.workbooks.list(),n.decks.list(),n.notes.list()]);return{docs:e.length,workbooks:i.length,decks:l.length,notes:d.length}}}]),await r()}et();
