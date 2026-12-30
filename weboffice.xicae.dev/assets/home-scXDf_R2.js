import{d as D,m as A,T as x,P as f,c as v,r as C,a as n,F as w,i as c,g as S,h as P,e as $,f as F,j as W,u as p,k as z,l as L,t as k}from"./ui-B7UqUcJd.js";import{a as T,i as E,g as U,j as I,p as R,m as N}from"./exporters-CWfDdJbr.js";import{P as j}from"./_commonjsHelpers-Cb73IeeU.js";import{U as g}from"./upload-tLsvdZrx.js";/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O=["svg",D,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 16 14"}]]];async function y(t){const i=t.name.toLowerCase(),s=t.name.replace(/\.[^.]+$/,"")||"Imported File";try{if(i.endsWith(".docx")||i.endsWith(".odt")){const{html:a,markdown:r}=i.endsWith(".odt")?await T(t):await E(t),l=await n.docs.save({id:p("doc"),title:s,html:a,markdown:r,pageSize:"a4",fontFamily:"sans",comments:[],snapshots:[],createdAt:Date.now(),updatedAt:Date.now()});window.location.href=`/docs/?id=${encodeURIComponent(l.id)}`;return}if(i.endsWith(".pptx")){const a=await U(t),r=await n.decks.save({id:p("deck"),title:s,theme:"obsidian",aspect:"16:9",transition:"fade",slides:a,createdAt:Date.now(),updatedAt:Date.now()});window.location.href=`/slides/?id=${encodeURIComponent(r.id)}`;return}if(i.endsWith(".xlsx")){const a=await I(t),r=await n.workbooks.save({id:p("wb"),title:s,activeSheetId:a[0].id,sheets:a,createdAt:Date.now(),updatedAt:Date.now()});window.location.href=`/sheets/?id=${encodeURIComponent(r.id)}`;return}if(i.endsWith(".csv")||i.endsWith(".tsv")){const a=await t.text(),r=R(a,i.endsWith(".tsv")?"	":void 0),l={};r.forEach((b,h)=>b.forEach((o,d)=>{o!==""&&(l[`${z(d)}${h+1}`]=o)}));const m=await n.workbooks.save({id:p("wb"),title:s,activeSheetId:"sheet-1",sheets:[{id:"sheet-1",name:"Sheet 1",rows:Math.max(40,r.length+10),cols:Math.max(16,(r[0]?.length||0)+4),cells:l,styles:{},colWidths:{},freezeRow:!0,freezeCol:!1,rules:[]}],createdAt:Date.now(),updatedAt:Date.now()});window.location.href=`/sheets/?id=${encodeURIComponent(m.id)}`;return}if(i.endsWith(".pdf")){await L(t),window.location.href="/pdf/";return}if(i.endsWith(".md")||i.endsWith(".txt")||i.endsWith(".rtf")){const a=await t.text(),r=await n.docs.save({id:p("doc"),title:s,html:i.endsWith(".md")?N(a):`<p>${$(a).replace(/\n/g,"<br/>")}</p>`,markdown:a,pageSize:"a4",fontFamily:"sans",comments:[],snapshots:[],createdAt:Date.now(),updatedAt:Date.now()});window.location.href=`/docs/?id=${encodeURIComponent(r.id)}`;return}k(`Unsupported file: ${t.name}`,"err")}catch(a){k(a?.message||"Could not open file","err")}}async function X(){const t=document.createElement("input");t.type="file",t.accept=".docx,.odt,.xlsx,.csv,.tsv,.pptx,.md,.txt,.rtf,.pdf",t.className="hidden";const i=await A({activeApp:"home",scrollable:!0,pillNav:!0,primaryActionLabel:"Open",onPrimaryAction:()=>t.click(),commands:()=>[{id:"hub-new-doc",group:"Create",label:"New Document",icon:j,run:()=>{window.location.href="/docs/"}},{id:"hub-new-sheet",group:"Create",label:"New Spreadsheet",icon:x,run:()=>{window.location.href="/sheets/"}},{id:"hub-new-deck",group:"Create",label:"New Presentation",icon:f,run:()=>{window.location.href="/slides/"}},{id:"hub-open-stylus",group:"Workspace",label:"Open Stylus",icon:v,run:()=>{window.location.href="https://stylus.xicae.dev/"}},{id:"hub-open-file",group:"File",label:"Open File…",icon:g,run:()=>t.click()}]});document.body.appendChild(t),C();const s=document.createElement("style");s.textContent=`
    .hub-wrap {
      width: 100%;
      max-width: 1040px;
      margin: 0 auto;
      padding: clamp(44px, 7vh, 76px) 20px clamp(64px, 9vh, 92px);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 42px;
    }
    .hub-hero {
      text-align: center;
      max-width: 640px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
    }
    .hub-kicker {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 28px;
      padding: 0 13px;
      border-radius: 999px;
      background: var(--bg-pill-grad);
      border: 1px solid var(--border);
      box-shadow: var(--border-rim);
      font-family: var(--font-mono);
      font-size: 10.5px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--ink-secondary);
    }
    .hub-title {
      margin: 0;
      font-size: clamp(2.8rem, 6.2vw, 4.4rem);
      font-weight: 800;
      letter-spacing: -0.045em;
      line-height: 1.02;
      background: linear-gradient(180deg, #ffffff 0%, #a1a1aa 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hub-sub {
      margin: 0;
      font-size: 15.5px;
      line-height: 1.55;
      color: var(--ink-secondary);
    }
    .hub-quick-pills {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 4px;
    }
    .hub-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px;
    }
    .hub-stack {
      position: relative;
      display: block;
    }
    .hub-stack::before {
      content: '';
      position: absolute;
      inset: 6px 10px -7px 10px;
      border-radius: 22px;
      background: linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(10,10,12,0.8) 100%);
      border: 1px solid rgba(255,255,255,0.06);
      z-index: 0;
      transition: transform var(--t-med), opacity var(--t-med);
    }
    .hub-card {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      min-height: 184px;
      padding: 24px 24px 22px;
      border-radius: 22px;
      border: 1px solid var(--border);
      background: var(--bg-surface-grad);
      box-shadow: var(--shadow-stack);
      transition: transform var(--t-med), border-color var(--t-med), background var(--t-med);
      text-align: left;
    }
    .hub-stack:hover .hub-card {
      transform: translateY(-3px);
      border-color: var(--border-strong);
      background: linear-gradient(168deg, rgba(36, 36, 42, 0.94) 0%, rgba(14, 14, 17, 0.98) 60%, #050507 100%);
    }
    .hub-stack:hover::before {
      transform: translateY(3px);
    }
    .hub-card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 24px;
    }
    .hub-card-ico {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      display: grid;
      place-items: center;
      background: var(--bg-pill-grad);
      border: 1px solid var(--border);
      box-shadow: var(--border-rim);
      color: var(--ink-bright);
    }
    .hub-card-badge {
      display: inline-flex;
      align-items: center;
      height: 24px;
      padding: 0 11px;
      border-radius: 999px;
      background: var(--bg-pill-grad);
      border: 1px solid var(--border);
      box-shadow: var(--border-rim);
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.08em;
      color: var(--ink-secondary);
      text-transform: uppercase;
    }
    .hub-stack:hover .hub-card-badge {
      border-color: var(--border-strong);
      color: var(--ink-bright);
    }
    .hub-card-name {
      margin: 0 0 7px;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--ink-bright);
      line-height: 1.2;
    }
    .hub-card-desc {
      margin: 0;
      font-size: 13px;
      line-height: 1.5;
      color: var(--ink-secondary);
    }
    .hub-resume {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .hub-resume-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 4px;
      font-family: var(--font-mono);
      font-size: 10.5px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--ink-muted);
    }
    .hub-resume-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(215px, 1fr));
      gap: 10px;
    }
    .hub-resume-pill {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 11px 15px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-pill-grad);
      box-shadow: var(--border-rim);
      transition: border-color var(--t-fast), background var(--t-fast);
      min-width: 0;
    }
    .hub-resume-pill:hover {
      border-color: var(--border-strong);
      background: var(--bg-pill-hover);
    }
    .hub-resume-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .hub-resume-left svg {
      color: var(--ink-bright);
      flex-shrink: 0;
    }
    .hub-resume-title {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--ink-bright);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .hub-resume-meta {
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--ink-muted);
      white-space: nowrap;
      flex-shrink: 0;
    }
    .hub-drop-overlay {
      position: fixed;
      inset: 0;
      z-index: 300;
      background: rgba(0, 0, 0, 0.86);
      backdrop-filter: blur(14px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .hub-drop-overlay.is-visible { display: flex; }
    .hub-drop-box {
      padding: 40px 56px;
      border-radius: 24px;
      border: 1px dashed var(--border-strong);
      background: var(--bg-surface-grad);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    @media (max-width: 900px) {
      .hub-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 560px) {
      .hub-grid { grid-template-columns: 1fr; }
      .hub-card { min-height: 150px; padding: 20px; }
    }
  `,document.head.appendChild(s);const a=document.createElement("main");a.className="hub-wrap";const r=[{href:"/docs/",badge:".DOCX",name:"Docs",icon:w,desc:"Document writer with full Word fidelity, tables, images, and PDF export",ext:!1},{href:"/sheets/",badge:".XLSX",name:"Sheets",icon:x,desc:"Spreadsheet workspace with formulas, charts, styles, and Excel export",ext:!1},{href:"/slides/",badge:".PPTX",name:"Slides",icon:f,desc:"Presentation deck studio with shapes, images, speaker notes, and PPTX export",ext:!1},{href:"/pdf/",badge:".PDF",name:"PDF Studio",icon:S,desc:"Visual PDF page workbench to merge, split, rotate, watermark, and sign",ext:!1},{href:"https://stylus.xicae.dev/",badge:"STYLUS ↗",name:"Stylus",icon:v,desc:"Structured notes, blocks, equations, and nested outlines",ext:!0},{href:"/vault/",badge:"ARCHIVE",name:"Vault",icon:P,desc:"Unified document archive, search, and portable backups",ext:!1}],[l,m,b]=await Promise.all([n.docs.list(),n.workbooks.list(),n.decks.list()]),h=[...l.map(e=>({icon:w,title:e.title,updatedAt:e.updatedAt,href:`/docs/?id=${encodeURIComponent(e.id)}`})),...m.map(e=>({icon:x,title:e.title,updatedAt:e.updatedAt,href:`/sheets/?id=${encodeURIComponent(e.id)}`})),...b.map(e=>({icon:f,title:e.title,updatedAt:e.updatedAt,href:`/slides/?id=${encodeURIComponent(e.id)}`}))].sort((e,u)=>u.updatedAt-e.updatedAt).slice(0,4);a.innerHTML=`
    <div class="hub-hero">
      <div class="hub-kicker">Xicae Productivity Suite</div>
      <h1 class="hub-title">WebOffice</h1>
      <p class="hub-sub">Documents, spreadsheets, presentations, and PDFs in one workspace.</p>
      <div class="hub-quick-pills">
        <a href="/docs/" class="wo-btn wo-btn-primary" style="height:36px;padding:0 18px;">New Document</a>
        <a href="/sheets/" class="wo-btn" style="height:36px;padding:0 16px;">New Sheet</a>
        <a href="/slides/" class="wo-btn" style="height:36px;padding:0 16px;">New Deck</a>
        <button type="button" class="wo-btn" id="hubOpenBtn" style="height:36px;padding:0 16px;">${c(g,13)}<span>Open File</span></button>
      </div>
    </div>

    <section class="hub-grid" aria-label="Workspace modules">
      ${r.map(e=>`
        <a class="hub-stack" href="${e.href}"${e.ext?' target="_blank" rel="noopener"':""}>
          <div class="hub-card">
            <div class="hub-card-top">
              <span class="hub-card-ico">${c(e.icon,16)}</span>
              <span class="hub-card-badge">${e.badge}</span>
            </div>
            <div>
              <h2 class="hub-card-name">${e.name}</h2>
              <p class="hub-card-desc">${e.desc}</p>
            </div>
          </div>
        </a>`).join("")}
    </section>

    ${h.length?`<section class="hub-resume" aria-label="Recent items">
            <div class="hub-resume-head">
              <span style="display:inline-flex;align-items:center;gap:6px;">${c(O,12)} Resume</span>
              <a href="/vault/" style="color:var(--ink-secondary);">View archive &rarr;</a>
            </div>
            <div class="hub-resume-row">
              ${h.map(e=>`
                <a class="hub-resume-pill" href="${e.href}">
                  <span class="hub-resume-left">
                    ${c(e.icon,14)}
                    <span class="hub-resume-title">${$(e.title)}</span>
                  </span>
                  <span class="hub-resume-meta">${F(e.updatedAt)}</span>
                </a>`).join("")}
            </div>
          </section>`:""}
  `,i.root.appendChild(a),i.root.appendChild(W()),a.querySelector("#hubOpenBtn")?.addEventListener("click",()=>t.click());const o=document.createElement("div");o.className="hub-drop-overlay",o.innerHTML=`
    <div class="hub-drop-box">
      <span style="color:var(--ink-bright);">${c(g,28)}</span>
      <div style="font-size:17px;font-weight:700;color:var(--ink-bright);">Drop file to open</div>
      <div style="font-size:12.5px;color:var(--ink-secondary);">.docx, .xlsx, .csv, .md, .txt, .pdf</div>
    </div>
  `,document.body.appendChild(o),t.addEventListener("change",()=>{const e=t.files?.[0];e&&y(e),t.value=""});let d=0;window.addEventListener("dragenter",e=>{e.dataTransfer?.types?.includes("Files")&&(d++,o.classList.add("is-visible"))}),window.addEventListener("dragleave",()=>{d=Math.max(0,d-1),d===0&&o.classList.remove("is-visible")}),window.addEventListener("dragover",e=>{e.dataTransfer?.types?.includes("Files")&&e.preventDefault()}),window.addEventListener("drop",e=>{e.preventDefault(),d=0,o.classList.remove("is-visible");const u=e.dataTransfer?.files?.[0];u&&y(u)})}X();
