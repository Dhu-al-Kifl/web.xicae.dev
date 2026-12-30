/**
 * docs-html.ts — Self-Hosted Pitch-Black Interactive OpenAPI Explorer (/docs)
 * Zero external CDN dependencies, loads directly from /openapi.json.
 */

export function getDocsHtml(): string {
  return `<!doctype html>
<html lang="en" class="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="dark" />
  <title>api.xicae — API Reference</title>
  <link rel="icon" type="image/svg+xml" href="https://xicae.dev/favicon.svg" />
  <style>
    :root {
      --bg: #000000; --surface: #070709; --elevated: #111114;
      --border: rgba(235, 227, 213, 0.10); --ink: #ebe3d5; --muted: #8a8175; --accent: #d97706;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: var(--bg); color: var(--ink); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.5; }
    a { color: inherit; text-decoration: none; }
    .top { position: sticky; top: 0; z-index: 20; background: rgba(0,0,0,0.96); padding: 0 1rem; border-bottom: 1px solid var(--border); }
    .top-in { max-width: 980px; margin: 0 auto; height: 54px; display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; }
    .wrap { max-width: 980px; margin: 0 auto; padding: 1.5rem 1rem 4rem; }
    .search { width: 100%; min-height: 44px; padding: 0 0.9rem; border-radius: 10px; background: var(--surface); border: 1px solid var(--border); color: var(--ink); font-family: monospace; font-size: 0.85rem; margin-bottom: 1.25rem; outline: none; }
    .ep { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; margin-bottom: 0.75rem; overflow: hidden; }
    .ep-sum { padding: 0.85rem 1rem; cursor: pointer; display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; list-style: none; }
    .method { font-family: monospace; font-size: 0.72rem; font-weight: 700; padding: 0.18rem 0.5rem; border-radius: 6px; background: rgba(217,119,6,0.14); color: var(--accent); text-transform: uppercase; }
    .path { font-family: monospace; font-size: 0.84rem; color: var(--ink); font-weight: 600; }
    .sum-txt { font-size: 0.82rem; color: var(--muted); margin-left: auto; }
    .ep-body { border-top: 1px solid var(--border); padding: 0.9rem 1rem; background: var(--bg); display: flex; flex-direction: column; gap: 0.65rem; font-size: 0.82rem; }
    .desc { color: var(--muted); }
    .try-row { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
    .btn { min-height: 38px; padding: 0 0.9rem; border-radius: 8px; border: 1px solid var(--border); background: var(--elevated); color: var(--ink); font-family: monospace; font-size: 0.78rem; cursor: pointer; }
    .btn-run { background: var(--ink); color: #000000; border: none; font-weight: 700; }
    textarea { width: 100%; min-height: 76px; padding: 0.6rem; border-radius: 8px; background: var(--surface); border: 1px solid var(--border); color: var(--ink); font-family: monospace; font-size: 0.76rem; outline: none; }
    pre { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 0.75rem; font-family: monospace; font-size: 0.74rem; max-height: 220px; overflow: auto; white-space: pre-wrap; word-break: break-word; }
  </style>
</head>
<body>
  <header class="top">
    <div class="top-in">
      <a href="/" style="font-weight:700;font-size:0.95rem;">api<span style="color:var(--muted);">.xicae / docs</span></a>
      <div style="display:flex;gap:0.5rem;">
        <a href="/" class="btn" style="display:inline-flex;align-items:center;">Playground</a>
        <a href="/openapi.json" class="btn" style="display:inline-flex;align-items:center;">openapi.json</a>
      </div>
    </div>
  </header>
  <main class="wrap">
    <input id="docSearch" class="search" type="text" placeholder="Filter endpoints by path, tag, or description..." />
    <div id="endpointsHost" style="color:var(--muted);font-family:monospace;font-size:0.82rem;">Loading OpenAPI specification...</div>
  </main>
  <script>
    let allOps = [];
    const host = document.getElementById('endpointsHost');
    const search = document.getElementById('docSearch');

    function render(filter) {
      const q = (filter || '').trim().toLowerCase();
      const filtered = q ? allOps.filter(o => (o.path + ' ' + o.method + ' ' + o.summary + ' ' + o.tags.join(' ')).toLowerCase().includes(q)) : allOps;
      host.innerHTML = '';
      if (filtered.length === 0) {
        host.innerHTML = '<p style="padding:1rem 0;">No matching endpoints.</p>';
        return;
      }
      filtered.forEach((op, idx) => {
        const det = document.createElement('details');
        det.className = 'ep';
        const hasBody = op.method === 'post';
        det.innerHTML = \`
          <summary class="ep-sum">
            <span class="method">\${op.method}</span>
            <span class="path">\${op.path}</span>
            <span class="sum-txt">\${op.summary || ''}</span>
          </summary>
          <div class="ep-body">
            <p class="desc">\${op.description || ''}</p>
            \${op.params.length ? '<div style="font-family:monospace;font-size:0.74rem;color:var(--ink);">Params: ' + op.params.map(p => p.name + (p.required ? '*' : '')).join(', ') + '</div>' : ''}
            \${hasBody ? '<textarea class="op-payload" placeholder="{}">{}</textarea>' : ''}
            <div class="try-row">
              <input class="op-path" value="\${op.exampleUrl}" style="flex:1;min-width:180px;min-height:38px;padding:0 0.7rem;border-radius:8px;background:var(--surface);border:1px solid var(--border);color:var(--ink);font-family:monospace;font-size:0.76rem;" />
              <button type="button" class="btn btn-run op-exec">Execute</button>
            </div>
            <pre class="op-res" style="display:none;"></pre>
          </div>\`;
        const execBtn = det.querySelector('.op-exec');
        const pathInp = det.querySelector('.op-path');
        const payloadEl = det.querySelector('.op-payload');
        const resPre = det.querySelector('.op-res');
        execBtn.addEventListener('click', async () => {
          resPre.style.display = 'block';
          resPre.textContent = 'Running...';
          try {
            const opts = { method: op.method.toUpperCase(), headers: {} };
            if (hasBody) { opts.headers['Content-Type'] = 'application/json'; opts.body = payloadEl.value || '{}'; }
            const r = await fetch(pathInp.value, opts);
            const t = await r.text();
            try { resPre.textContent = JSON.stringify(JSON.parse(t), null, 2); } catch { resPre.textContent = t; }
          } catch (e) { resPre.textContent = String(e); }
        });
        host.appendChild(det);
      });
    }

    fetch('/openapi.json').then(r => r.json()).then(spec => {
      for (const [path, methods] of Object.entries(spec.paths || {})) {
        for (const [method, info] of Object.entries(methods)) {
          const params = Array.isArray(info.parameters) ? info.parameters : [];
          const qs = params.filter(p => p.in === 'query' && p.schema?.example).map(p => p.name + '=' + encodeURIComponent(p.schema.example)).join('&');
          allOps.push({
            path,
            method,
            summary: info.summary || '',
            description: info.description || '',
            tags: info.tags || [],
            params,
            exampleUrl: qs ? path + '?' + qs : path
          });
        }
      }
      render('');
    });
    search.addEventListener('input', () => render(search.value));
  </script>
</body>
</html>`;
}
