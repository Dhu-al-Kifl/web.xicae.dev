import '../styles/tokens.css';
import '../styles/shell.css';
import { ArrowUpRight, ChevronLeft } from 'lucide';
import { iconSvg } from '../core/ui';

const TARGET = 'https://stylus.xicae.dev/';

document.body.innerHTML = `
  <main style="min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px;background:#000000;">
    <div style="width:100%;max-width:440px;padding:32px;border-radius:20px;border:1px solid var(--border);background:var(--bg-surface);text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px;">
      <a href="/" class="wo-back-btn" aria-label="Back to WebOffice" style="align-self:flex-start;">${iconSvg(ChevronLeft, 16)}</a>
      <h1 style="margin:4px 0 0;font-size:24px;font-weight:800;letter-spacing:-0.03em;color:var(--ink-bright);">Notes moved to Stylus</h1>
      <p style="margin:0;font-size:13.5px;color:var(--ink-secondary);line-height:1.6;">Structured notes, blocks, math, and outlines live in Stylus. Any earlier drafts remain safe inside Vault.</p>
      <div style="display:flex;gap:10px;margin-top:8px;flex-wrap:wrap;justify-content:center;">
        <a href="${TARGET}" class="wo-btn wo-btn-primary" style="height:38px;padding:0 18px;"><span>Open Stylus</span>${iconSvg(ArrowUpRight, 14)}</a>
        <a href="/vault/" class="wo-btn" style="height:38px;padding:0 16px;">Open Vault</a>
      </div>
    </div>
  </main>
`;
