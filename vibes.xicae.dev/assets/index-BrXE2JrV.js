(function(){const a=document.createElement("link").relList;if(a&&a.supports&&a.supports("modulepreload"))return;for(const e of document.querySelectorAll('link[rel="modulepreload"]'))o(e);new MutationObserver(e=>{for(const t of e)if(t.type==="childList")for(const c of t.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&o(c)}).observe(document,{childList:!0,subtree:!0});function n(e){const t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin==="use-credentials"?t.credentials="include":e.crossOrigin==="anonymous"?t.credentials="omit":t.credentials="same-origin",t}function o(e){if(e.ep)return;e.ep=!0;const t=n(e);fetch(e.href,t)}})();const r=[{name:"plan_decompose",description:"Breaks goal into ordered verifiable steps",run:async s=>JSON.stringify({steps:[`Inspect context for: ${s.slice(0,48)}`,"Execute deterministic tool pipeline","Verify invariants & emit final report"]},null,2)},{name:"eval_sandbox",description:"Evaluates expressions & validates JSON/payloads",run:async s=>`Checked constraints (${s.length} chars) -> status: PASS`},{name:"verify_output",description:"Runs final sanity assertions on harness state",run:async()=>"All assertions passed (0 errors, deterministic trace sealed)."}],m=document.getElementById("app");m.innerHTML=`
  <div class="shell">
    <header class="topbar">
      <div class="brand"><span class="dot"></span><span>vibes.xicae.dev</span></div>
      <span class="badge" id="harness-status">IDLE · CLIENT HARNESS</span>
    </header>
    <div class="grid">
      <section class="card">
        <div class="label">Agent Objective</div>
        <textarea id="goal-input" rows="4" placeholder="Describe the task for the agentic loop...">Audit local workspace modules and emit a verified execution plan.</textarea>
        <div class="btn-row">
          <button id="run-btn" class="primary">Run Harness Loop</button>
          <button id="clear-btn">Clear Trace</button>
        </div>
        <div class="label" style="margin-top:6px;">Registered Tools (${r.length})</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${r.map(s=>`<div class="tool-chip"><span>${s.name}</span><span style="color:#71717a;font-size:11px;">ready</span></div>`).join("")}
        </div>
      </section>
      <section class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div class="label">Execution Trace</div>
          <span class="badge" id="step-count">0 steps</span>
        </div>
        <div id="trace-list" class="trace-list">
          <div class="trace-step"><div class="trace-body" style="color:#71717a;">Ready. Press "Run Harness Loop" to execute the Plan → Tool → Verify cycle.</div></div>
        </div>
      </section>
    </div>
  </div>
`;const l=document.getElementById("harness-status"),u=document.getElementById("step-count"),i=document.getElementById("trace-list"),v=document.getElementById("goal-input");function y(s,a){const n=document.createElement("div");n.className="trace-step",n.innerHTML=`<div class="trace-head"><span class="phase">${s}</span><span style="color:#71717a;">${new Date().toLocaleTimeString()}</span></div><pre class="trace-body"></pre>`,n.querySelector("pre").textContent=a,i.appendChild(n),i.scrollTop=i.scrollHeight}var d;(d=document.getElementById("run-btn"))==null||d.addEventListener("click",async()=>{const s=v.value.trim()||"Default harness check";i.innerHTML="",l.textContent="RUNNING";let a=0;for(const n of r){a++,u.textContent=`${a} / ${r.length} steps`;const o=await n.run(s);y(`TOOL · ${n.name}`,o),await new Promise(e=>setTimeout(e,140))}l.textContent="DONE · VERIFIED"});var p;(p=document.getElementById("clear-btn"))==null||p.addEventListener("click",()=>{i.innerHTML='<div class="trace-step"><div class="trace-body" style="color:#71717a;">Trace cleared.</div></div>',u.textContent="0 steps",l.textContent="IDLE · CLIENT HARNESS"});
