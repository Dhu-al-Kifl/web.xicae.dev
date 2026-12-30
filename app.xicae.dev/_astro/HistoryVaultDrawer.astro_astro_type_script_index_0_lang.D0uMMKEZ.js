import{a as x,i as g,n as b,r as y,t as w}from"./opfs-vault.B3blkDPl.js";import{n as p}from"./media-detection.BPS7rO1U.js";import{n as h}from"./zip-streamer.CTaGYTHl.js";import{t as o}from"./audio-synthesizer.CEKymNXn.js";var s=document.getElementById("vault-drawer-backdrop"),r=document.getElementById("vault-drawer-panel"),L=document.getElementById("vault-drawer-close-btn"),m=document.getElementById("vault-count-badge"),f=document.getElementById("vault-quota-text"),v=document.getElementById("vault-quota-bar"),n=document.getElementById("vault-items-list"),B=document.getElementById("vault-clear-all-btn"),i=!1;function E(){i=!0,s?.classList.remove("opacity-0","pointer-events-none"),s?.classList.add("opacity-100","pointer-events-auto"),r?.classList.remove("translate-x-full"),r?.classList.add("translate-x-0"),l(),o.playPop()}function c(){i=!1,s?.classList.add("opacity-0","pointer-events-none"),s?.classList.remove("opacity-100","pointer-events-auto"),r?.classList.add("translate-x-full"),r?.classList.remove("translate-x-0")}function $(){i?c():E()}L?.addEventListener("click",c);s?.addEventListener("click",c);async function l(){const[a,t]=await Promise.all([x(),g()]);m&&(m.textContent=`${a.length} items`),f&&(f.textContent=`${t.usageFormatted} used of ${t.quotaFormatted}`),v&&(v.style.width=`${Math.min(100,t.percentUsed)}%`),I(a)}function I(a){if(n){if(a.length===0){n.innerHTML=`
        <div class="py-12 text-center text-xs font-mono text-[#a1a1aa] space-y-2">
          <div class="text-xl">📂</div>
          <p class="font-medium text-white">No recent files yet</p>
          <p class="text-[11px] text-[#a1a1aa]">Files you compress will appear here for easy re-downloading.</p>
        </div>
      `;return}n.innerHTML=a.map(t=>{const e=new Date(t.timestamp).toLocaleString(void 0,{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}),d=t.savedPercent?`-${t.savedPercent}%`:"OPTIMIZED";return`
          <div class="rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 p-3 flex flex-col gap-2 transition-all">
            <div class="flex items-center justify-between gap-2">
              <span class="font-mono text-xs text-white font-medium truncate" title="${t.fileName}">
                ${t.fileName}
              </span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#48bb78]/20 text-[#9ae6b4] border border-[#48bb78]/30">
                ${d}
              </span>
            </div>

            <div class="flex items-center justify-between flex-wrap gap-1 text-[11px] font-mono text-[#a1a1aa]">
              <span>${e}</span>
              <span>${p(t.originalSize)} → <strong class="text-[#10B981]">${p(t.compressedSize)}</strong></span>
            </div>

            <div class="pt-2 border-t border-white/5 flex items-center justify-end gap-2">
              <button
                type="button"
                data-download-id="${t.id}"
                data-filename="${t.fileName}"
                class="vault-download-btn min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#10B981]/10 hover:bg-[#10B981]/20 text-[#ffffff] border border-[#10B981]/30 text-xs font-mono transition-colors cursor-pointer flex items-center gap-1"
              >
                <span>Re-Download</span>
                <span>(↓)</span>
              </button>

              <button
                type="button"
                data-delete-id="${t.id}"
                class="vault-delete-btn min-h-[36px] px-3 py-1.5 rounded-xl hover:bg-rose-500/20 text-[#a1a1aa] hover:text-rose-400 text-xs font-mono transition-colors cursor-pointer"
                title="Delete from device"
              >
                Delete
              </button>
            </div>
          </div>
        `}).join(""),n.querySelectorAll(".vault-download-btn").forEach(t=>{t.addEventListener("click",async()=>{const e=t.getAttribute("data-download-id"),d=t.getAttribute("data-filename")||"downloaded-file";if(!e)return;o.playPop();const u=await y(e);u&&(h(u,d),o.playSuccess())})}),n.querySelectorAll(".vault-delete-btn").forEach(t=>{t.addEventListener("click",async()=>{const e=t.getAttribute("data-delete-id");e&&(o.playPop(),await b(e),l())})})}}B?.addEventListener("click",async()=>{o.playPop(),await w(),l()});window.addEventListener("compress:toggle-vault",$);window.addEventListener("compress:vault-updated",l);l();export{c as closeVault,E as openVault};
