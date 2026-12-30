import{i as c,t as f}from"./runs.DWKOMlNh.js";var l=o=>String(o??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");function p(o){const s=c.getProjects(),i=c.getActiveProjectId(),r=document.getElementById("projects-list"),m=document.getElementById("projects-count");r&&(m&&(m.textContent=`${s.length}`),r.innerHTML=s.map(e=>{const a=e.id===i||i==="default"&&e.id==="default",t=e.id==="default",n=e.id===o,u=new Date(e.updatedAt).toLocaleDateString();return`
        <div class="project-card p-4 sm:p-5 rounded-2xl bg-white/85 backdrop-blur-xl border-2 border-white/70 shadow-sm flex items-center justify-between gap-4 transition-all duration-200 hover:bg-white/95 ${n?"ring-2 ring-amber-400":""}">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 mb-1">
              <span class="px-1.5 py-0.5 rounded bg-slate-900 text-emerald-400 font-mono text-[10px] font-bold shrink-0">/</span>
              <span class="font-extrabold text-base text-slate-800 truncate">${l(e.name)}</span>
              ${a?'<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">Active</span>':""}
            </div>
            <span class="text-xs font-medium text-slate-400">${l(e.template)} · ${u}</span>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            ${t?"":`<button data-delete-id="${l(e.id)}" class="btn-delete p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-colors cursor-pointer" title="Delete">🗑️</button>`}
            <a 
              href="/editor?project=${encodeURIComponent(String(e.id??""))}" 
              data-project-id="${l(e.id)}"
              data-astro-prefetch="hover"
              class="btn-open-project px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold active:scale-95 transition-all shadow-sm"
            >
              Open
            </a>
          </div>
        </div>
      `}).join(""),r.querySelectorAll(".btn-open-project").forEach(e=>{e.addEventListener("click",a=>{const t=a.currentTarget.getAttribute("data-project-id");t&&c.setActiveProjectId(t)})}),r.querySelectorAll(".btn-delete").forEach(e=>{e.addEventListener("click",async a=>{const t=a.currentTarget.getAttribute("data-delete-id");if(!t||!confirm("Delete this project?"))return;const n=a.currentTarget.closest(".project-card");n&&(n.style.transition="opacity 0.2s ease, transform 0.2s ease",n.style.opacity="0",n.style.transform="scale(0.96)",await new Promise(u=>setTimeout(u,200))),await c.deleteProject(t)&&await f(t),p()})}))}var g=document.getElementById("form-create-project"),d=document.getElementById("input-project-name"),b=document.getElementById("select-project-template");g?.addEventListener("submit",async o=>{o.preventDefault();const s=d?.value.trim();if(!s)return;const i=b?.value||"blank",r=await c.createProject(s,i);d&&(d.value="",d.blur()),p(r.id)});p();document.addEventListener("astro:page-load",()=>p());
