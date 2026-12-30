import{d as K,a as T,u as M,m as Be,F as Me,b as Z,s as ee,t as D,i as L,q as Ie,e as r,C as Te,r as De,f as Ne}from"./ui-B7UqUcJd.js";import{w as Ae,x as Pe,g as je}from"./exporters-CWfDdJbr.js";import{P as te}from"./_commonjsHelpers-Cb73IeeU.js";import{C as xe}from"./copy-BdWg69Ji.js";import{T as we}from"./trash-2-B3_CMknw.js";import{P as Ue}from"./printer-9gWIM-KV.js";import{U as Fe}from"./upload-tLsvdZrx.js";import{F as He,X as ie}from"./x-bqDwVxiu.js";import{A as Re,a as Oe}from"./arrow-up-BfjYoD0C.js";/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ge=["svg",K,[["path",{d:"m9 18 6-6-6-6"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $e=["svg",K,[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const We=["svg",K,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M15 3v18"}]]];/**
 * @license lucide v0.474.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ke=["svg",K,[["polygon",{points:"6 3 20 12 6 21 6 3"}]]],X={obsidian:{label:"Obsidian Chrome",bg:"#050507",fg:"#ffffff",accent:"#e4e4e7",muted:"#a1a1aa",border:"rgba(255,255,255,0.10)"},gold:{label:"Carbon Matte",bg:"#0a0a0c",fg:"#fafafa",accent:"#d4d4d8",muted:"#a1a1aa",border:"rgba(255,255,255,0.14)"},minimal:{label:"Pure Black",bg:"#000000",fg:"#ffffff",accent:"#ffffff",muted:"#71717a",border:"rgba(255,255,255,0.12)"},ivory:{label:"Daylight Paper",bg:"#f8fafc",fg:"#09090b",accent:"#18181b",muted:"#52525b",border:"rgba(0,0,0,0.10)"},slate:{label:"Midnight Slate",bg:"#090d16",fg:"#f0f6fc",accent:"#38bdf8",muted:"#8b949e",border:"rgba(56,189,248,0.18)"},crimson:{label:"Crimson Noir",bg:"#090507",fg:"#fff1f2",accent:"#fb7185",muted:"#a1a1aa",border:"rgba(251,113,133,0.18)"}};function Se(n){const E=n.trim().replace("#","");if(!/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(E))return!1;const t=E.length===3?E.split("").map(h=>h+h).join(""):E,d=parseInt(t.slice(0,2),16),c=parseInt(t.slice(2,4),16),y=parseInt(t.slice(4,6),16);return(.2126*d+.7152*c+.0722*y)/255>.55}function Xe(n,E,t,d){return n.elements?.length?n.elements.map(c=>{const y=c.kind==="badge"?c.color||E:"rgba(20,20,24,0.9)",h=c.kind==="badge"?Se(y)?"#09090b":"#ffffff":"#f4f4f6",o=c.kind==="callout"?`border:1.5px solid ${c.color||E};`:"border:1px solid rgba(255,255,255,0.18);",$=c.kind==="badge"?"4px 10px":"8px 12px",C=c.kind==="badge"?"999px":"10px",x=d?"cursor:grab;user-select:none;":"pointer-events:none;";return`<div data-el-id="${r(c.id)}" style="position:absolute;left:${c.x}%;top:${c.y}%;z-index:4;background:${y};color:${h};${o}padding:${$};border-radius:${C};font-size:clamp(0.65rem,0.9vw,0.82rem);font-weight:700;letter-spacing:0.01em;box-shadow:0 6px 18px rgba(0,0,0,0.4);max-width:44%;${x}">${r(c.text)}</div>`}).join(""):""}function H(n,E,t=!1,d=!1){const c=X[E],y=n.customBg||c.bg,h=Se(y),o={bg:y,fg:h?"#09090b":"#ffffff",accent:n.customAccent||(h&&c.accent==="#ffffff"?"#18181b":c.accent),muted:h?"#52525b":c.muted,border:h?"rgba(0,0,0,0.12)":"rgba(255,255,255,0.12)",cardBg:h?"rgba(0,0,0,0.035)":"rgba(255,255,255,0.025)",codeBg:h?"#f1f5f9":"#0a0a0d"},$=t?"7vw 8vw":"7% 8%",C=t?"clamp(2rem,5vw,4rem)":"clamp(1.3rem,2.4vw,2.2rem)",x=t?"clamp(1rem,1.9vw,1.35rem)":"clamp(0.8rem,1.1vw,1rem)",b=t?"clamp(1rem,1.8vw,1.3rem)":"clamp(0.75rem,1vw,0.95rem)",p=q=>d?` contenteditable="true" data-se="${q}" style="outline:none;cursor:text;"`:"",N=n.imageFit==="cover"?"cover":"contain";let w="";if(n.layout==="hero")w=`<div style="height:100%;padding:${$};display:flex;flex-direction:column;justify-content:center;background:${o.bg};color:${o.fg};">
      <div style="width:42px;height:3px;background:${o.accent};margin-bottom:18px;border-radius:99px;"></div>
      <h2${p("title")} style="margin:0 0 12px;font-size:${C};font-weight:800;letter-spacing:-0.035em;line-height:1.08;outline:none;">${r(n.title)}</h2>
      <p${p("subtitle")} style="margin:0;font-size:${x};color:${o.muted};max-width:72%;outline:none;">${r(n.subtitle)}</p>
    </div>`;else if(n.layout==="quote")w=`<div style="height:100%;padding:${$};display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:${o.bg};color:${o.fg};">
      <div${p("title")} style="font-size:${C};font-family:var(--font-serif);font-style:italic;max-width:80%;line-height:1.25;outline:none;">${r(n.title)}</div>
      <div${p("subtitle")} style="margin-top:18px;font-size:${x};color:${o.accent};font-weight:600;outline:none;">${r(n.subtitle)}</div>
    </div>`;else if(n.layout==="metrics"){const q=n.metrics?.length?n.metrics:[{value:"99.9%",label:"Uptime"},{value:"120K",label:"Active Users"},{value:"6",label:"Unified Apps"}];w=`<div style="height:100%;padding:${$};display:flex;flex-direction:column;justify-content:center;background:${o.bg};color:${o.fg};">
      <h2${p("title")} style="margin:0 0 6px;font-size:${C};font-weight:700;letter-spacing:-0.03em;outline:none;">${r(n.title)}</h2>
      <p${p("subtitle")} style="margin:0 0 24px;font-size:${x};color:${o.muted};outline:none;">${r(n.subtitle)}</p>
      <div style="display:grid;grid-template-columns:repeat(${Math.min(q.length,3)},1fr);gap:16px;">
        ${q.map(v=>`<div style="padding:16px;border-radius:10px;border:1px solid ${o.border};border-top:2px solid ${o.accent};background:${o.cardBg};"><div style="font-size:clamp(1.2rem,2.6vw,2.4rem);font-weight:800;color:${o.accent};letter-spacing:-0.03em;">${r(v.value)}</div><div style="font-size:0.8em;color:${o.muted};margin-top:4px;">${r(v.label)}</div></div>`).join("")}
      </div>
    </div>`}else if(n.layout==="columns"){const q=n.bullets||[],v=n.rightBullets||[];w=`<div style="height:100%;padding:${$};display:flex;flex-direction:column;justify-content:center;background:${o.bg};color:${o.fg};">
      <h2${p("title")} style="margin:0 0 18px;font-size:${C};font-weight:700;letter-spacing:-0.03em;outline:none;">${r(n.title)}</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;font-size:${b};">
        <ul style="margin:0;padding-left:18px;display:grid;gap:8px;">${q.map((A,P)=>`<li${p(`bullet-${P}`)} style="outline:none;">${r(A)}</li>`).join("")}</ul>
        <ul style="margin:0;padding-left:18px;display:grid;gap:8px;">${v.map((A,P)=>`<li${p(`rbullet-${P}`)} style="outline:none;">${r(A)}</li>`).join("")}</ul>
      </div>
    </div>`}else n.layout==="image"?w=`<div style="height:100%;padding:${$};display:grid;grid-template-columns:1.1fr 0.9fr;gap:24px;align-items:center;background:${o.bg};color:${o.fg};">
      <div>
        <h2${p("title")} style="margin:0 0 10px;font-size:${C};font-weight:700;letter-spacing:-0.03em;outline:none;">${r(n.title)}</h2>
        <p${p("subtitle")} style="margin:0;font-size:${x};color:${o.muted};outline:none;">${r(n.subtitle)}</p>
      </div>
      <div style="height:74%;border-radius:12px;border:1px solid ${o.border};overflow:hidden;display:grid;place-items:center;background:${o.cardBg};padding:6px;">
        ${n.imageUrl?`<img src="${r(n.imageUrl)}" alt="" style="width:100%;height:100%;object-fit:${N};border-radius:8px;"/>`:`<span style="color:${o.muted};font-size:11px;font-family:var(--font-mono);text-align:center;">Drop image here or set URL in inspector</span>`}
      </div>
    </div>`:n.layout==="fullimage"?w=`<div style="height:100%;padding:${t?"4vw":"4%"};display:flex;flex-direction:column;gap:12px;background:${o.bg};color:${o.fg};">
      <div style="flex:1;min-height:0;border-radius:12px;border:1px solid ${o.border};overflow:hidden;display:grid;place-items:center;background:${o.cardBg};padding:4px;">
        ${n.imageUrl?`<img src="${r(n.imageUrl)}" alt="" style="width:100%;height:100%;object-fit:${N};border-radius:8px;"/>`:`<span style="color:${o.muted};font-size:11px;font-family:var(--font-mono);">Drop image onto canvas</span>`}
      </div>
      <div>
        <h2${p("title")} style="margin:0 0 4px;font-size:clamp(1rem,1.8vw,1.6rem);font-weight:700;outline:none;">${r(n.title)}</h2>
        <p${p("subtitle")} style="margin:0;font-size:clamp(0.72rem,1vw,0.92rem);color:${o.muted};outline:none;">${r(n.subtitle)}</p>
      </div>
    </div>`:n.layout==="code"?w=`<div style="height:100%;padding:${$};display:flex;flex-direction:column;justify-content:center;background:${o.bg};color:${o.fg};">
      <h2${p("title")} style="margin:0 0 12px;font-size:${C};font-weight:700;letter-spacing:-0.03em;outline:none;">${r(n.title)}</h2>
      <pre style="flex:1;margin:0;padding:16px 18px;border-radius:12px;background:${o.codeBg};border:1px solid ${o.border};font-family:var(--font-mono);font-size:${b};color:${o.fg};overflow:auto;white-space:pre-wrap;">${r(n.bullets.join(`
`)||n.subtitle||"// Add lines in inspector")}</pre>
    </div>`:w=`<div style="height:100%;padding:${$};display:flex;flex-direction:column;justify-content:center;background:${o.bg};color:${o.fg};">
      <h2${p("title")} style="margin:0 0 6px;font-size:${C};font-weight:700;letter-spacing:-0.03em;outline:none;">${r(n.title)}</h2>
      ${n.subtitle||d?`<p${p("subtitle")} style="margin:0 0 18px;font-size:${x};color:${o.muted};outline:none;">${r(n.subtitle)}</p>`:""}
      <ul style="list-style:none;padding:0;margin:0;display:grid;gap:10px;font-size:${b};">
        ${n.bullets.map((q,v)=>`<li style="display:flex;gap:10px;"><span style="color:${o.accent};font-weight:700;">—</span><span${p(`bullet-${v}`)} style="outline:none;flex:1;">${r(q)}</span></li>`).join("")}
      </ul>
    </div>`;return`<div style="position:relative;width:100%;height:100%;overflow:hidden;">${w}${Xe(n,o.accent,o.fg,d)}</div>`}async function Ke(){const n=await T.decks.list(),E=new URLSearchParams(window.location.search).get("id");let t=E&&n.find(e=>e.id===E)||n[0]||{id:M("deck"),title:"Product Deck",theme:"obsidian",aspect:"16:9",transition:"fade",slides:[{id:M("sl"),layout:"hero",title:"Quarterly Review",subtitle:"Strategy, execution, and next milestones.",bullets:[],notes:"Open with the key objective for this quarter."},{id:M("sl"),layout:"bullets",title:"Key Priorities",subtitle:"Focused roadmap across teams",bullets:["Deliver consistent product polish across all modules","Streamline document, spreadsheet, and deck workflows","Expand export fidelity for enterprise formats"],notes:"Highlight progress across each pillar."},{id:M("sl"),layout:"metrics",title:"Highlights",subtitle:"Snapshot of current performance",bullets:[],metrics:[{value:"50+",label:"Formulas"},{value:"10+",label:"Export Formats"},{value:"6",label:"Unified Tools"}],notes:"Walk through the core numbers."}],createdAt:Date.now(),updatedAt:Date.now()};n.length||await T.decks.save(t);let d=0,c=window.innerWidth>=900,y=!1,h=!1,o=null;const $=()=>t.slides[d]||t.slides[0],C=document.createElement("style");C.textContent=`
    .sl-strip { width: 176px; flex-shrink: 0; background: var(--bg-chrome); border-right: 1px solid var(--border); overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
    .sl-thumb { border-radius: 7px; border: 1.5px solid var(--border); overflow: hidden; cursor: pointer; background: var(--bg-surface); transition: border-color var(--t-fast); text-align: left; padding: 0; width: 100%; }
    .sl-thumb:hover { border-color: var(--border-strong); }
    .sl-thumb.is-active { border-color: #ffffff; box-shadow: 0 0 0 1px rgba(255,255,255,0.4); }
    .sl-thumb-inner { position: relative; width: 100%; aspect-ratio: 16/9; overflow: hidden; pointer-events: none; background: #000; }
    .sl-thumb-scale { position: absolute; top: 0; left: 0; width: 640px; height: 360px; transform: scale(0.242); transform-origin: top left; }
    .sl-thumb-foot { padding: 4px 6px; font-family: var(--font-mono); font-size: 9.5px; color: var(--ink-muted); display: flex; justify-content: space-between; border-top: 1px solid var(--border); background: var(--bg-chrome); }
    .sl-stage { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; background: var(--bg-void); overflow: auto; gap: 14px; }
    .sl-canvas { width: 100%; max-width: 920px; aspect-ratio: 16/9; border-radius: 14px; overflow: hidden; box-shadow: var(--shadow-sheet); border: 1px solid var(--border); position: relative; }
    .sl-canvas.is-43 { aspect-ratio: 4/3; max-width: 720px; }
    .sl-canvas.is-over { outline: 2px dashed rgba(255,255,255,0.65); }
    .sl-grid { width: 100%; max-width: 1080px; display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 16px; align-self: flex-start; margin: auto 0; }
    .sl-grid-card { border-radius: 14px; border: 1.5px solid var(--border); background: var(--bg-surface-grad); overflow: hidden; cursor: pointer; text-align: left; padding: 0; transition: border-color var(--t-fast), transform var(--t-fast); }
    .sl-grid-card:hover { border-color: var(--border-strong); transform: translateY(-2px); }
    .sl-grid-card.is-active { border-color: #ffffff; }
    .sl-grid-scale { position: relative; width: 100%; aspect-ratio: 16/9; overflow: hidden; pointer-events: none; background: #000; }
    .sl-grid-inner { position: absolute; top: 0; left: 0; width: 640px; height: 360px; transform: scale(0.36); transform-origin: top left; }
    .sl-present { position: fixed; inset: 0; z-index: 400; background: #000; display: flex; flex-direction: column; }
    .sl-present-stage { flex: 1; position: relative; overflow: hidden; }
    .sl-anim-fade { animation: slFade 260ms var(--ease); }
    .sl-anim-slide { animation: slSlide 260ms var(--ease); }
    @keyframes slFade { from { opacity: 0.25; } to { opacity: 1; } }
    @keyframes slSlide { from { opacity: 0.4; transform: translateX(36px); } to { opacity: 1; transform: translateX(0); } }
    .sl-laser { position: fixed; width: 10px; height: 10px; border-radius: 50%; background: #f43f5e; box-shadow: 0 0 12px #f43f5e; pointer-events: none; transform: translate(-50%,-50%); z-index: 450; display: none; }
    .sl-present-hud { height: 44px; display: flex; align-items: center; justify-content: space-between; padding: 0 14px; background: rgba(7,7,9,0.92); border-top: 1px solid var(--border); font-family: var(--font-mono); font-size: 11px; color: var(--ink-secondary); gap: 8px; }
    .sl-file-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg-surface-grad); font-size: 12px; cursor: pointer; }
    .sl-file-item.is-cur { border-color: rgba(255,255,255,0.45); background: var(--bg-elevated); }
    @media (max-width: 780px) { .sl-strip { display: none; } .sl-stage { padding: 12px; } }
  `,document.head.appendChild(C);const x=await Be({activeApp:"slides",title:t.title,editableTitle:!0,onTitleChange:e=>{t.title=e||"Untitled Deck",S()},exportMenu:()=>[{heading:"Export Presentation"},{label:"PowerPoint (.pptx)",onClick:async()=>{const e=await Ae(t.title,t.slides,t.theme,t.aspect);Z(e,ee(t.title,"pptx")),D("Exported .pptx","ok")}},{label:"Standalone HTML Deck (.html)",onClick:()=>{Z(Pe(t.title,t.slides,t.theme),ee(t.title,"html")),D("Exported .html deck","ok")}},{label:"Markdown Outline (.md)",icon:Me,onClick:()=>Z(new Blob([Ee(t)],{type:"text/markdown"}),ee(t.title,"md"))},{label:"Print / PDF",icon:Ue,onClick:()=>window.print()},{divider:!0},{label:"Import PowerPoint (.pptx) or Markdown (.md)",icon:Fe,onClick:()=>w.click()}],commands:()=>[{id:"sl-present",group:"Slides",label:"Start Presenter Mode",icon:ke,run:ce},{id:"sl-grid",group:"Slides",label:"Toggle Slide Sorter Grid",icon:$e,run:ne},{id:"sl-add",group:"Slides",label:"Add New Slide",icon:te,run:oe},{id:"sl-dup",group:"Slides",label:"Duplicate Slide",icon:xe,run:ae},{id:"sl-del",group:"Slides",label:"Delete Slide",icon:we,run:re}]}),b=document.createElement("div");b.className="wo-ribbon",b.innerHTML=`
    <div class="wo-pill-group">
      <button type="button" class="wo-icon-btn" id="slFilesBtn" title="Decks">${L(He,13)}</button>
      <div class="wo-sep"></div>
      <button type="button" class="wo-btn" id="slAdd" style="border:none;background:transparent;height:26px;">${L(te,13)}<span>Slide</span></button>
      <div class="wo-sep"></div>
      <button type="button" class="wo-icon-btn" id="slDup" title="Duplicate">${L(xe,13)}</button>
      <button type="button" class="wo-icon-btn" id="slUp" title="Move up">${L(Re,13)}</button>
      <button type="button" class="wo-icon-btn" id="slDown" title="Move down">${L(Oe,13)}</button>
      <button type="button" class="wo-icon-btn" id="slDel" title="Delete slide">${L(we,13)}</button>
    </div>
    <div class="wo-pill-group">
      <select class="wo-select" id="slTheme" title="Theme" style="border:none;background:transparent;height:26px;">${Object.entries(X).map(([e,l])=>`<option value="${e}">${l.label}</option>`).join("")}</select>
      <div class="wo-sep"></div>
      <select class="wo-select" id="slLayout" title="Layout" style="border:none;background:transparent;height:26px;">
        <option value="hero">Hero Title</option>
        <option value="bullets">Bullets</option>
        <option value="columns">Two Column</option>
        <option value="metrics">KPI Metrics</option>
        <option value="quote">Quote</option>
        <option value="image">Image Split</option>
        <option value="fullimage">Visual Full</option>
        <option value="code">Code Block</option>
      </select>
      <div class="wo-sep"></div>
      <select class="wo-select" id="slTrans" title="Slide transition" style="border:none;background:transparent;height:26px;">
        <option value="fade">Fade</option>
        <option value="slide">Slide</option>
        <option value="none">Instant</option>
      </select>
      <div class="wo-sep"></div>
      <button type="button" class="wo-btn" id="slAspect" style="height:26px;border:none;background:transparent;">${t.aspect}</button>
    </div>
    <div style="flex:1;"></div>
    <button type="button" class="wo-icon-btn" id="slGridBtn" title="Slide Sorter Grid">${L($e,13)}</button>
    <button type="button" class="wo-btn wo-btn-accent" id="slPresent" style="height:30px;">${L(ke,13)}<span>Present</span></button>
    <button type="button" class="wo-icon-btn ${c?"is-active":""}" id="slInspToggle" title="Toggle inspector">${L(We,13)}</button>
  `,x.root.appendChild(b);const p=document.createElement("div");p.className="wo-workspace",p.innerHTML=`
    <aside class="sl-strip" id="slStrip"></aside>
    <main class="sl-stage">
      <h1 class="sr-only">Slides</h1>
      <div class="sl-canvas ${t.aspect==="4:3"?"is-43":""}" id="slCanvas"></div>
      <div class="sl-grid hidden" id="slGridHost"></div>
    </main>
    <aside class="wo-drawer ${c?"":"hidden"}" id="slInsp">
      <div class="wo-drawer-head"><span id="slInspHead">Slide Inspector</span><button type="button" class="wo-icon-btn" id="slInspClose">${L(ie,13)}</button></div>
      <div class="wo-drawer-body" id="slInspBody"></div>
    </aside>
  `,x.root.appendChild(p);const N=document.createElement("footer");N.className="wo-statusbar",N.innerHTML=`<div class="wo-status-group"><span id="slStatus">Slide 1 / ${t.slides.length}</span></div><div class="wo-status-group"><span>PPTX · HTML · MD</span></div>`,x.root.appendChild(N),Ie(x.root);const w=document.createElement("input");w.type="file",w.accept=".pptx,.md,.txt",w.className="hidden",document.body.appendChild(w);const q=p.querySelector("#slStrip"),v=p.querySelector("#slCanvas"),A=p.querySelector("#slGridHost"),P=p.querySelector("#slInsp"),le=p.querySelector("#slInspHead"),m=p.querySelector("#slInspBody"),Le=N.querySelector("#slStatus"),Y=b.querySelector("#slTheme"),_=b.querySelector("#slLayout"),J=b.querySelector("#slTrans");function S(){x.setSaveState("saving"),o&&clearTimeout(o),o=setTimeout(async()=>{try{await T.decks.save(t),x.setSaveState("saved")}catch{x.setSaveState("error")}},300)}function Ee(e){return e.slides.map(l=>[`# ${l.title}`,l.subtitle,...l.bullets.map(a=>`- ${a}`),l.notes?`> Notes: ${l.notes}`:""].filter(Boolean).join(`
`)).join(`

---

`)}async function se(){le.textContent="Decks";const e=await T.decks.list();m.innerHTML=`
      <button type="button" class="wo-btn wo-btn-primary" id="slNewDeck" style="width:100%;height:32px;">${L(te,13)}<span>New Deck</span></button>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
        ${e.map(l=>`
          <div class="sl-file-item ${l.id===t.id?"is-cur":""}" data-open-deck="${l.id}">
            <div style="min-width:0;flex:1;">
              <div style="font-weight:600;color:var(--ink-bright);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r(l.title||"Untitled Deck")}</div>
              <div class="mono" style="font-size:10px;color:var(--ink-muted);">${l.slides.length} slides · ${Ne(l.updatedAt)}</div>
            </div>
            ${e.length>1&&l.id!==t.id?`<button type="button" class="wo-icon-btn" data-del-deck="${l.id}" title="Delete" style="width:24px;height:24px;">${L(ie,11)}</button>`:""}
          </div>
        `).join("")}
      </div>
    `,m.querySelector("#slNewDeck")?.addEventListener("click",async()=>{await T.decks.save(t),t={id:M("deck"),title:"New Presentation",theme:"obsidian",aspect:"16:9",transition:"fade",slides:[{id:M("sl"),layout:"hero",title:"Presentation Title",subtitle:"Subtitle & speaker",bullets:[],notes:""}],createdAt:Date.now(),updatedAt:Date.now()},d=0,h=!1,x.titleInput&&(x.titleInput.value=t.title),await T.decks.save(t),k()}),m.querySelectorAll("[data-open-deck]").forEach(l=>{l.addEventListener("click",async a=>{if(a.target.closest("[data-del-deck]"))return;const s=e.find(u=>u.id===l.dataset.openDeck);s&&(await T.decks.save(t),t=s,d=0,h=!1,x.titleInput&&(x.titleInput.value=t.title),k())})}),m.querySelectorAll("[data-del-deck]").forEach(l=>{l.addEventListener("click",async a=>{a.stopPropagation(),await T.decks.delete(l.dataset.delDeck),se()})})}function R(){if(h){se();return}le.textContent="Slide Inspector";const e=$(),l=e.layout==="image"||e.layout==="fullimage",a=e.layout==="bullets"||e.layout==="columns"||e.layout==="code";m.innerHTML=`
      <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Title</label>
      <input class="wo-input" id="siTitle" value="${r(e.title)}" />
      <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Subtitle / Attribution</label>
      <input class="wo-input" id="siSub" value="${r(e.subtitle)}" />
      ${l?`
        <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Image (URL, Drop, or Upload)</label>
        <input class="wo-input" id="siImg" value="${r(e.imageUrl||"")}" placeholder="https://..." />
        <div style="display:grid;grid-template-columns:1fr 90px;gap:6px;">
          <input class="wo-input" id="siImgFile" type="file" accept="image/png,image/jpeg,image/webp" style="height:32px;padding:4px;" />
          <select class="wo-select" id="siImgFit" style="height:32px;">
            <option value="contain" ${(e.imageFit||"contain")==="contain"?"selected":""}>Contain</option>
            <option value="cover" ${e.imageFit==="cover"?"selected":""}>Cover</option>
          </select>
        </div>`:""}
      ${a?`<label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">${e.layout==="code"?"Code Lines":"Bullets (one per line)"}</label><textarea class="wo-input" id="siBullets" style="height:120px;padding:8px;resize:vertical;${e.layout==="code"?"font-family:var(--font-mono);font-size:11.5px;":""}">${r(e.bullets.join(`
`))}</textarea>`:""}
      ${e.layout==="columns"?`<label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Right Column Bullets</label><textarea class="wo-input" id="siRight" style="height:100px;padding:8px;resize:vertical;">${r((e.rightBullets||[]).join(`
`))}</textarea>`:""}
      ${e.layout==="metrics"?`<label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Metrics (Value|Label per line)</label><textarea class="wo-input" id="siMetrics" style="height:100px;padding:8px;resize:vertical;font-family:var(--font-mono);font-size:11px;">${r((e.metrics||[]).map(i=>`${i.value}|${i.label}`).join(`
`))}</textarea>`:""}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Background<input class="wo-input" id="siBg" type="color" value="${e.customBg||X[t.theme].bg}" style="height:32px;padding:3px;width:100%;" /></label>
        <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Accent<input class="wo-input" id="siAcc" type="color" value="${e.customAccent||X[t.theme].accent}" style="height:32px;padding:3px;width:100%;" /></label>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;">
        <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Floating Badges &amp; Callouts</label>
        <div style="display:flex;gap:4px;">
          <button type="button" class="wo-btn" id="siAddBadge" style="height:22px;font-size:10.5px;">+ Badge</button>
          <button type="button" class="wo-btn" id="siAddCallout" style="height:22px;font-size:10.5px;">+ Callout</button>
        </div>
      </div>
      ${e.elements?.length?`<div style="display:grid;gap:4px;">${e.elements.map((i,g)=>`<div style="display:flex;align-items:center;gap:6px;padding:4px 8px;border:1px solid var(--border);border-radius:8px;background:rgba(255,255,255,0.03);font-size:11px;"><span class="mono" style="color:var(--ink-muted);text-transform:uppercase;font-size:9.5px;">${r(i.kind)}</span><input class="wo-input" data-el-txt="${g}" value="${r(i.text)}" style="height:24px;flex:1;min-width:0;font-size:11px;"/><button type="button" class="wo-icon-btn" data-el-del="${g}" style="width:22px;height:22px;" title="Remove">×</button></div>`).join("")}</div>`:""}
      <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Speaker Notes</label>
      <textarea class="wo-input" id="siNotes" style="height:90px;padding:8px;resize:vertical;">${r(e.notes||"")}</textarea>
    `;const s=()=>{v.innerHTML=H(e,t.theme,!1,!0),O(),S()},u=i=>{e.elements=e.elements||[],e.elements.push({id:M("el"),kind:i,text:i==="badge"?"KEY METRIC":"Key takeaway callout",x:72,y:i==="badge"?8:76}),s(),R()};m.querySelector("#siAddBadge")?.addEventListener("click",()=>u("badge")),m.querySelector("#siAddCallout")?.addEventListener("click",()=>u("callout")),m.querySelectorAll("[data-el-txt]").forEach(i=>{i.addEventListener("input",()=>{const g=Number(i.dataset.elTxt);e.elements?.[g]&&(e.elements[g].text=i.value,s())})}),m.querySelectorAll("[data-el-del]").forEach(i=>{i.addEventListener("click",()=>{const g=Number(i.dataset.elDel);e.elements?.splice(g,1),s(),R()})}),m.querySelector("#siTitle")?.addEventListener("input",i=>{e.title=i.target.value,s()}),m.querySelector("#siSub")?.addEventListener("input",i=>{e.subtitle=i.target.value,s()}),m.querySelector("#siImg")?.addEventListener("input",i=>{e.imageUrl=i.target.value,s()}),m.querySelector("#siImgFit")?.addEventListener("change",i=>{e.imageFit=i.target.value,s()}),m.querySelector("#siImgFile")?.addEventListener("change",i=>{const g=i.target.files?.[0];if(!g)return;const z=new FileReader;z.onload=()=>{e.imageUrl=String(z.result||""),s(),D("Image embedded","ok")},z.readAsDataURL(g)}),m.querySelector("#siBg")?.addEventListener("input",i=>{e.customBg=i.target.value,s()}),m.querySelector("#siAcc")?.addEventListener("input",i=>{e.customAccent=i.target.value,s()}),m.querySelector("#siBullets")?.addEventListener("input",i=>{e.bullets=i.target.value.split(/\r?\n/).filter(g=>g.trim()),s()}),m.querySelector("#siRight")?.addEventListener("input",i=>{e.rightBullets=i.target.value.split(/\r?\n/).filter(g=>g.trim()),s()}),m.querySelector("#siMetrics")?.addEventListener("input",i=>{e.metrics=i.target.value.split(/\r?\n/).map(g=>g.split("|")).filter(g=>g[0]?.trim()).map(g=>({value:g[0].trim(),label:(g[1]||"").trim()})),s()}),m.querySelector("#siNotes")?.addEventListener("input",i=>{e.notes=i.target.value,S()})}let I=null,Q={dx:0,dy:0};v.addEventListener("pointerdown",e=>{const l=e.target.closest("[data-el-id]");if(!l)return;e.preventDefault(),I=l.dataset.elId;const a=v.getBoundingClientRect(),s=$().elements?.find(u=>u.id===I);if(!s){I=null;return}Q={dx:(e.clientX-a.left)/a.width*100-s.x,dy:(e.clientY-a.top)/a.height*100-s.y}}),window.addEventListener("pointermove",e=>{if(!I)return;const l=$().elements?.find(u=>u.id===I);if(!l)return;const a=v.getBoundingClientRect();l.x=Math.max(2,Math.min(86,Math.round((e.clientX-a.left)/a.width*100-Q.dx))),l.y=Math.max(2,Math.min(88,Math.round((e.clientY-a.top)/a.height*100-Q.dy)));const s=v.querySelector(`[data-el-id="${I}"]`);s&&(s.style.left=`${l.x}%`,s.style.top=`${l.y}%`)}),window.addEventListener("pointerup",()=>{I&&(I=null,O(),S())}),v.addEventListener("input",e=>{const l=e.target.closest("[data-se]");if(!l)return;const a=l.dataset.se,s=l.textContent||"",u=$();if(a==="title"){u.title=s;const i=m.querySelector("#siTitle");i&&(i.value=s)}else if(a==="subtitle"){u.subtitle=s;const i=m.querySelector("#siSub");i&&(i.value=s)}else if(a.startsWith("bullet-")){u.bullets[Number(a.slice(7))]=s;const i=m.querySelector("#siBullets");i&&(i.value=u.bullets.join(`
`))}else if(a.startsWith("rbullet-")){u.rightBullets=u.rightBullets||[],u.rightBullets[Number(a.slice(8))]=s;const i=m.querySelector("#siRight");i&&(i.value=u.rightBullets.join(`
`))}O(),S()}),v.addEventListener("dragover",e=>{e.preventDefault(),v.classList.add("is-over")}),v.addEventListener("dragleave",()=>v.classList.remove("is-over")),v.addEventListener("drop",e=>{e.preventDefault(),v.classList.remove("is-over");const l=e.dataTransfer?.files?.[0];if(!l||!l.type.startsWith("image/"))return;const a=new FileReader;a.onload=()=>{const s=$();s.imageUrl=String(a.result||""),s.layout!=="image"&&s.layout!=="fullimage"&&(s.layout="image"),k(),S(),D("Image embedded onto slide","ok")},a.readAsDataURL(l)});function Ce(){A.innerHTML=t.slides.map((e,l)=>`
      <button type="button" class="sl-grid-card ${l===d?"is-active":""}" data-gidx="${l}">
        <div class="sl-grid-scale"><div class="sl-grid-inner">${H(e,t.theme,!1)}</div></div>
        <div class="sl-thumb-foot"><span>${String(l+1).padStart(2,"0")} · ${r(e.title.slice(0,22)||"Slide")}</span><span>${r(e.layout)}</span></div>
      </button>`).join(""),A.querySelectorAll("[data-gidx]").forEach(e=>{e.addEventListener("click",()=>{d=Number(e.dataset.gidx),y=!1,k()})})}function ne(){y=!y,k()}function O(){q.innerHTML=t.slides.map((e,l)=>`
      <button type="button" class="sl-thumb ${l===d?"is-active":""}" data-idx="${l}">
        <div class="sl-thumb-inner"><div class="sl-thumb-scale">${H(e,t.theme,!1)}</div></div>
        <div class="sl-thumb-foot"><span>${String(l+1).padStart(2,"0")}</span><span>${r(e.layout)}</span></div>
      </button>`).join(""),q.querySelectorAll("[data-idx]").forEach(e=>{e.addEventListener("click",()=>{d=Number(e.dataset.idx),y=!1,k()})})}function k(){const e=$();Y.value=t.theme,_.value=e.layout,J.value=t.transition||"fade",v.classList.toggle("is-43",t.aspect==="4:3"),v.classList.toggle("hidden",y),A.classList.toggle("hidden",!y),b.querySelector("#slGridBtn")?.classList.toggle("is-active",y),b.querySelector("#slFilesBtn")?.classList.toggle("is-active",h&&c),y?Ce():v.innerHTML=H(e,t.theme,!1,!0),Le.textContent=`Slide ${d+1} / ${t.slides.length}`,O(),R()}function oe(){const e={id:M("sl"),layout:"bullets",title:"New Slide",subtitle:"",bullets:["Point one","Point two"],notes:""};t.slides.splice(d+1,0,e),d++,y=!1,k(),S()}function ae(){const e={...JSON.parse(JSON.stringify($())),id:M("sl")};t.slides.splice(d+1,0,e),d++,y=!1,k(),S()}function re(){t.slides.length<=1||(t.slides.splice(d,1),d=Math.max(0,d-1),k(),S())}function de(e){const l=d+e;if(l<0||l>=t.slides.length)return;const[a]=t.slides.splice(d,1);t.slides.splice(l,0,a),d=l,k(),S()}function ce(){let e=d;const l=Date.now();let a=!1,s=!1,u=null;const i=document.createElement("div");i.className="sl-present",i.innerHTML=`
      <div class="sl-present-stage" id="pStage"></div>
      <div id="pNotes" class="hidden" style="padding:10px 18px;background:#0a0a0d;border-top:1px solid var(--border);font-size:12.5px;color:var(--ink-secondary);max-height:110px;overflow-y:auto;"></div>
      <div class="sl-present-hud">
        <span id="pCounter"></span>
        <span id="pNextLbl" style="color:var(--ink-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:40vw;"></span>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" class="wo-btn" id="pNotesBtn" style="height:24px;">Notes (N)</button>
          <button type="button" class="wo-btn" id="pSpeakerBtn" style="height:24px;">Console (W)</button>
          <button type="button" class="wo-btn" id="pLaserBtn" style="height:24px;">Laser (L)</button>
          <button type="button" class="wo-icon-btn" id="pPrev">${L(Te,14)}</button>
          <button type="button" class="wo-icon-btn" id="pNext">${L(Ge,14)}</button>
          <button type="button" class="wo-icon-btn" id="pExit">${L(ie,14)}</button>
        </div>
      </div>
      <div class="sl-laser" id="pLaser"></div>
    `,document.body.appendChild(i);const g=i.querySelector("#pStage"),z=i.querySelector("#pNotes"),V=i.querySelector("#pCounter"),B=i.querySelector("#pNextLbl"),G=i.querySelector("#pLaser"),pe=()=>{if(!u||u.closed)return;const f=t.slides[e],W=t.slides[e+1],U=Math.floor((Date.now()-l)/1e3),ze=`${String(Math.floor(U/60)).padStart(2,"0")}:${String(U%60).padStart(2,"0")}`,F=u.document;if(!F.body)return;const be=F.getElementById("spClock"),ve=F.getElementById("spSlide"),he=F.getElementById("spNotes"),ye=F.getElementById("spNext");be&&(be.textContent=ze),ve&&(ve.textContent=`Slide ${e+1} / ${t.slides.length} — ${f.title||"Untitled"}`),he&&(he.textContent=f.notes||"No speaker notes for this slide."),ye&&(ye.textContent=W?`Up Next: ${W.title||"Untitled"}`:"End of Presentation")},ue=()=>{const f=window.open("","weboffice_speaker","width=560,height=440");if(!f){D("Allow pop-ups to open Speaker Console","err");return}u=f,f.document.open(),f.document.write(`<!doctype html><html><head><title>Speaker Console — ${r(t.title)}</title><style>body{margin:0;padding:20px;background:#050507;color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Inter',sans-serif;display:flex;flex-direction:column;gap:14px;height:100vh;box-sizing:border-box;}.top{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.12);padding-bottom:10px;}.clock{font-family:monospace;font-size:24px;font-weight:700;color:#fff;}.slide{font-size:13px;color:#a1a1aa;}.notes{flex:1;overflow:auto;font-size:18px;line-height:1.55;white-space:pre-wrap;background:#0d0d10;border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:16px;}.next{font-size:13px;color:#a1a1aa;padding:10px 14px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);}</style></head><body><div class="top"><div class="slide" id="spSlide"></div><div class="clock" id="spClock">00:00</div></div><div class="notes" id="spNotes"></div><div class="next" id="spNext"></div></body></html>`),f.document.close(),pe()},ge=()=>{const f=Math.floor((Date.now()-l)/1e3);V.textContent=`${e+1} / ${t.slides.length} · ${String(Math.floor(f/60)).padStart(2,"0")}:${String(f%60).padStart(2,"0")}`,pe()},j=()=>{const f=t.slides[e],W=t.transition==="slide"?"sl-anim-slide":t.transition==="fade"?"sl-anim-fade":"";g.innerHTML=`<div class="${W}" style="height:100%;">${H(f,t.theme,!0,!1)}</div>`,z.textContent=f.notes||"No speaker notes for this slide.";const U=t.slides[e+1];B.textContent=U?`Next: ${U.title||"Untitled"}`:"End of deck",ge()},qe=setInterval(ge,1e3),fe=()=>{clearInterval(qe),window.removeEventListener("keydown",me);try{u?.close()}catch{}i.remove()},me=f=>{f.key==="Escape"?fe():f.key==="ArrowRight"||f.key===" "?(e=Math.min(t.slides.length-1,e+1),j()):f.key==="ArrowLeft"?(e=Math.max(0,e-1),j()):f.key.toLowerCase()==="n"?(a=!a,z.classList.toggle("hidden",!a)):f.key.toLowerCase()==="w"?ue():f.key.toLowerCase()==="l"&&(s=!s,G.style.display=s?"block":"none")};i.addEventListener("mousemove",f=>{s&&(G.style.left=`${f.clientX}px`,G.style.top=`${f.clientY}px`)}),i.querySelector("#pPrev")?.addEventListener("click",()=>{e=Math.max(0,e-1),j()}),i.querySelector("#pNext")?.addEventListener("click",()=>{e=Math.min(t.slides.length-1,e+1),j()}),i.querySelector("#pNotesBtn")?.addEventListener("click",()=>{a=!a,z.classList.toggle("hidden",!a)}),i.querySelector("#pSpeakerBtn")?.addEventListener("click",ue),i.querySelector("#pLaserBtn")?.addEventListener("click",()=>{s=!s,G.style.display=s?"block":"none"}),i.querySelector("#pExit")?.addEventListener("click",fe),window.addEventListener("keydown",me),j()}b.querySelector("#slFilesBtn")?.addEventListener("click",()=>{c?h=!h:(c=!0,h=!0,P.classList.remove("hidden")),k()}),b.querySelector("#slGridBtn")?.addEventListener("click",ne),b.querySelector("#slAdd")?.addEventListener("click",oe),b.querySelector("#slDup")?.addEventListener("click",ae),b.querySelector("#slUp")?.addEventListener("click",()=>de(-1)),b.querySelector("#slDown")?.addEventListener("click",()=>de(1)),b.querySelector("#slDel")?.addEventListener("click",re),b.querySelector("#slPresent")?.addEventListener("click",ce),b.querySelector("#slAspect")?.addEventListener("click",e=>{t.aspect=t.aspect==="16:9"?"4:3":"16:9",e.currentTarget.textContent=t.aspect,k(),S()}),Y.addEventListener("change",()=>{t.theme=Y.value,k(),S()}),_.addEventListener("change",()=>{$().layout=_.value,y=!1,k(),S()}),J.addEventListener("change",()=>{t.transition=J.value,S()}),b.querySelector("#slInspToggle")?.addEventListener("click",e=>{h=!1,c=!c,P.classList.toggle("hidden",!c),e.currentTarget.classList.toggle("is-active",c),R()}),p.querySelector("#slInspClose")?.addEventListener("click",()=>{c=!1,h=!1,P.classList.add("hidden"),b.querySelector("#slInspToggle")?.classList.remove("is-active")}),w.addEventListener("change",async()=>{const e=w.files?.[0];if(!e)return;if(e.name.toLowerCase().endsWith(".pptx")){try{const s=await je(e);s.length&&(t.slides=s,(!t.title||t.title==="Untitled Deck")&&(t.title=e.name.replace(/\.pptx$/i,"")),d=0,k(),S(),D(`Imported ${t.slides.length} slide(s) from .pptx`,"ok"))}catch(s){D(s?.message||"Could not import .pptx","err")}w.value="";return}const a=(await e.text()).split(/\n---+\n/).map(s=>s.trim()).filter(Boolean);t.slides=a.map((s,u)=>{const i=s.split(/\r?\n/).map(B=>B.trim()).filter(Boolean),g=(i[0]||`Slide ${u+1}`).replace(/^#+\s*/,""),z=i.slice(1).filter(B=>/^[-*]\s+/.test(B)).map(B=>B.replace(/^[-*]\s+/,"")),V=i.slice(1).find(B=>!/^[-*]\s+/.test(B)&&!B.startsWith(">"))||"";return{id:M("sl"),layout:u===0?"hero":z.length?"bullets":"hero",title:g,subtitle:V,bullets:z,notes:""}}),d=0,k(),S(),D(`Imported ${t.slides.length} slides`,"ok"),w.value=""}),k(),De()}Ke();
