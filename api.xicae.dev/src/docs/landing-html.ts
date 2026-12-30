/**
 * landing-html.ts — Pitch-Black Dual-Mode REST & MCP Developer Workbench for api.xicae.dev
 */

export function getLandingHtml(): string {
  return `<!doctype html>
<html lang="en" class="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="dark" />
  <title>api.xicae — Xicae REST v1 & MCP Gateway</title>
  <meta name="description" content="58 edge developer tools across REST v1, Streamable HTTP MCP, batch pipelines, and WebDrop peer rooms." />
  <link rel="icon" type="image/svg+xml" href="https://xicae.dev/favicon.svg" />
  <link rel="canonical" href="https://api.xicae.dev" />
  <style>
    :root {
      --bg: #000000; --surface: #070709; --elevated: #111114;
      --border: rgba(235, 227, 213, 0.10); --border-strong: rgba(235, 227, 213, 0.22);
      --ink: #ebe3d5; --muted: #8a8175; --accent: #d97706;
    }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background: var(--bg); color: var(--ink);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      line-height: 1.55; min-height: 100vh; overflow-x: hidden;
    }
    a { color: inherit; text-decoration: none; }
    .topbar { position: sticky; top: 0; z-index: 30; background: rgba(0, 0, 0, 0.96); padding: 0 1rem; }
    .topbar-inner { max-width: 960px; margin: 0 auto; height: 56px; display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; }
    .brand { font-weight: 700; font-size: 0.95rem; letter-spacing: -0.02em; }
    .brand span { color: var(--muted); font-weight: 500; }
    .nav-links { display: flex; align-items: center; gap: 0.35rem; overflow-x: auto; }
    .pill-link {
      min-height: 36px; padding: 0 0.65rem; border-radius: 9999px;
      border: 1px solid var(--border); background: var(--surface);
      font-size: 0.73rem; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      display: inline-flex; align-items: center; white-space: nowrap; flex-shrink: 0;
    }
    @media (max-width: 480px) {
      .pill-link { padding: 0 0.52rem; font-size: 0.68rem; min-height: 34px; }
    }
    .pill-link:hover { border-color: var(--accent); }
    .wrap { max-width: 960px; margin: 0 auto; padding: 1.25rem 1rem 3.5rem; }
    .meta-tag {
      display: inline-block; font-family: ui-monospace, monospace; font-size: 0.72rem;
      color: var(--accent); background: rgba(217, 119, 6, 0.10);
      border: 1px solid rgba(217, 119, 6, 0.28); padding: 0.2rem 0.65rem;
      border-radius: 9999px; margin-bottom: 0.65rem;
    }
    h1 { font-size: clamp(1.7rem, 4vw, 2.4rem); font-weight: 800; letter-spacing: -0.03em; line-height: 1.15; margin-bottom: 0.5rem; }
    .lead { color: var(--muted); font-size: 0.92rem; max-width: 700px; margin-bottom: 1rem; }
    .cfg-box {
      background: var(--surface); border: 1px solid var(--border); border-radius: 14px;
      padding: 0.75rem 0.9rem; margin-bottom: 1.5rem;
    }
    .cfg-tabs { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.55rem; }
    .cfg-pills { display: flex; gap: 0.35rem; flex-wrap: wrap; }
    .mini-tab {
      min-height: 32px; padding: 0 0.65rem; border-radius: 9999px;
      border: 1px solid var(--border); background: var(--bg); color: var(--muted);
      font-family: ui-monospace, monospace; font-size: 0.72rem; cursor: pointer; white-space: nowrap;
    }
    .mini-tab.active { background: var(--elevated); color: var(--ink); border-color: var(--accent); }
    .copy-btn {
      min-height: 32px; padding: 0 0.75rem; border-radius: 8px;
      background: var(--elevated); border: 1px solid var(--border-strong);
      color: var(--ink); font-family: ui-monospace, monospace; font-size: 0.73rem; cursor: pointer;
    }
    .copy-btn:hover { border-color: var(--accent); }
    .cfg-pre {
      background: var(--bg); border: 1px solid var(--border); border-radius: 8px;
      padding: 0.55rem 0.75rem; font-family: ui-monospace, monospace; font-size: 0.76rem;
      color: var(--ink); overflow-x: auto; white-space: pre;
    }
    .studio {
      background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
      padding: 1rem; margin-bottom: 1.75rem;
    }
    .studio-head {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 0.6rem; padding-bottom: 0.75rem; margin-bottom: 0.85rem; border-bottom: 1px solid var(--border);
    }
    .mode-switch { display: flex; gap: 0.4rem; }
    .mode-btn {
      min-height: 38px; padding: 0 0.9rem; border-radius: 9999px;
      border: 1px solid var(--border); background: var(--bg); color: var(--muted);
      font-family: ui-monospace, monospace; font-size: 0.76rem; font-weight: 600; cursor: pointer;
    }
    .mode-btn.active { background: var(--ink); color: #000000; border-color: var(--ink); }
    .status-meta { font-family: ui-monospace, monospace; font-size: 0.74rem; color: var(--muted); }
    .chips { display: flex; gap: 0.4rem; overflow-x: auto; padding-bottom: 0.4rem; margin-bottom: 0.75rem; }
    .pg-bar { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.75rem; }
    .pg-method {
      min-height: 44px; padding: 0 0.75rem; border-radius: 10px;
      background: var(--elevated); border: 1px solid var(--border); color: var(--accent);
      font-family: ui-monospace, monospace; font-size: 0.78rem; font-weight: 700; display: inline-flex; align-items: center;
    }
    .pg-input {
      flex: 1; min-width: 180px; min-height: 44px; padding: 0 0.85rem;
      border-radius: 10px; background: var(--bg); border: 1px solid var(--border);
      color: var(--ink); font-family: ui-monospace, monospace; font-size: 0.8rem; outline: none;
    }
    .pg-run {
      min-height: 44px; padding: 0 1.1rem; border-radius: 10px;
      background: var(--ink); color: #000000; font-weight: 700; font-size: 0.82rem; border: none; cursor: pointer;
    }
    .pg-body {
      width: 100%; min-height: 78px; padding: 0.65rem 0.85rem; border-radius: 10px;
      background: var(--bg); border: 1px solid var(--border); color: var(--ink);
      font-family: ui-monospace, monospace; font-size: 0.76rem; margin-bottom: 0.75rem; resize: vertical; outline: none;
    }
    .pg-out {
      background: var(--bg); border: 1px solid var(--border); border-radius: 10px;
      padding: 0.85rem; font-family: ui-monospace, monospace; font-size: 0.74rem;
      color: var(--ink); max-height: 270px; overflow: auto; white-space: pre-wrap; word-break: break-word;
    }
    .mcp-split { display: grid; grid-template-columns: 1fr; gap: 0.85rem; }
    @media (min-width: 720px) { .mcp-split { grid-template-columns: 270px 1fr; } }
    .tool-list { max-height: 310px; overflow-y: auto; display: flex; flex-direction: column; gap: 0.3rem; }
    .tool-item {
      text-align: left; width: 100%; padding: 0.5rem 0.65rem; border-radius: 8px;
      border: 1px solid transparent; background: var(--bg); color: var(--muted);
      font-family: ui-monospace, monospace; font-size: 0.73rem; cursor: pointer;
    }
    .tool-item.active, .tool-item:hover { background: var(--elevated); color: var(--ink); border-color: var(--border-strong); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 0.85rem; margin-bottom: 2.25rem; }
    .card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.05rem; }
    .card h3 { font-size: 0.94rem; margin-bottom: 0.35rem; display: flex; align-items: center; justify-content: space-between; }
    .card h3 span { font-family: ui-monospace, monospace; font-size: 0.68rem; color: var(--accent); }
    .card p { font-size: 0.82rem; color: var(--muted); }
    footer {
      border-top: 1px solid var(--border); padding-top: 1.4rem; font-size: 0.8rem; color: var(--muted);
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.85rem;
    }
    .foot-links { display: flex; flex-wrap: wrap; gap: 1rem; }
    .foot-links a:hover { color: var(--ink); }
  </style>
</head>
<body>
  <nav class="topbar">
    <div class="topbar-inner">
      <a href="/" class="brand">api<span>.xicae</span></a>
      <div class="nav-links">
        <a href="/tools.min.json" class="pill-link">tools.min</a>
        <a href="/docs" class="pill-link">Docs</a>
        <a href="/openapi.json" class="pill-link">OpenAPI</a>
        <a href="/llms.txt" class="pill-link">llms.txt</a>
      </div>
    </div>
  </nav>

  <main class="wrap">
    <section>
      <div class="meta-tag">INDEX &bull; WEBMCP &bull; ?mcp_pin=</div>
      <h1>api.xicae.dev</h1>
      <p class="lead">Subdomain documentation and <code>navigator.modelContext</code> / <code>?mcp_pin=</code> connection reference.</p>

      <div class="cfg-box">
        <div class="cfg-tabs">
          <div class="cfg-pills">
            <button type="button" class="mini-tab active" data-cfg="cli">CLI Install</button>
            <button type="button" class="mini-tab" data-cfg="json">MCP JSON Config</button>
            <button type="button" class="mini-tab" data-cfg="ns">Scoped Sub-Routers</button>
          </div>
          <button type="button" id="copyCfgBtn" class="copy-btn">Copy</button>
        </div>
        <pre id="cfgPre" class="cfg-pre">npx xicae-mcp install</pre>
      </div>
    </section>

    <section class="studio" aria-label="Interactive REST and MCP Workbench">
      <div class="studio-head">
        <div class="mode-switch">
          <button type="button" id="modeSolveBtn" class="mode-btn active">Solve</button>
          <button type="button" id="modeRestBtn" class="mode-btn">REST v1</button>
          <button type="button" id="modeMcpBtn" class="mode-btn">MCP (59)</button>
        </div>
        <span class="status-meta" id="pgStatus">Ready</span>
      </div>

      <!-- SOLVE ZERO-GUESS MODE -->
      <div id="solvePane">
        <div class="chips" id="solveChips">
          <button type="button" class="mini-tab" data-solve="prayer times in Tokyo">prayer times in Tokyo</button>
          <button type="button" class="mini-tab" data-solve="2500 VAT in de">2500 VAT in de</button>
          <button type="button" class="mini-tab" data-solve="*/15 * * * *">*/15 * * * *</button>
          <button type="button" class="mini-tab" data-solve="sha256 hello">sha256 hello</button>
          <button type="button" class="mini-tab" data-solve="sqrt(144) * 3">sqrt(144) * 3</button>
        </div>
        <div class="pg-bar">
          <span class="pg-method">POST</span>
          <input type="text" class="pg-input" id="solveInput" value="prayer times in Tokyo" aria-label="Task string" />
          <button type="button" class="pg-run" id="solveRunBtn">Solve</button>
        </div>
        <pre class="pg-out" id="solveOut">Type any supported task or click a chip above.</pre>
      </div>

      <!-- REST MODE -->
      <div id="restPane" style="display:none;">
        <div class="chips" id="pgPresets">
          <button type="button" class="mini-tab active" data-idx="0">Miqat (London)</button>
          <button type="button" class="mini-tab" data-idx="1">14 IDEs</button>
          <button type="button" class="mini-tab" data-idx="2">Stylus MD &rarr; Blocks</button>
          <button type="button" class="mini-tab" data-idx="3">WebDrop Room</button>
          <button type="button" class="mini-tab" data-idx="4">Batch Pipeline</button>
          <button type="button" class="mini-tab" data-idx="5">Cron Next 5</button>
          <button type="button" class="mini-tab" data-idx="6">JWT Decode</button>
          <button type="button" class="mini-tab" data-idx="7">SHA-256</button>
        </div>
        <div class="pg-bar">
          <span class="pg-method" id="pgMethod">GET</span>
          <input type="text" class="pg-input" id="pgUrl" value="/v1/prayer-times?city=london" aria-label="Endpoint path" />
          <button type="button" class="copy-btn" id="copyCurlBtn" style="min-height:44px;">Copy cURL</button>
          <button type="button" class="pg-run" id="pgRunBtn">Send</button>
        </div>
        <textarea id="pgBody" class="pg-body" style="display:none;" aria-label="JSON payload"></textarea>
        <pre class="pg-out" id="pgOut">Click "Send" to execute against the live gateway.</pre>
      </div>

      <!-- MCP LIVE EXPLORER MODE -->
      <div id="mcpPane" style="display:none;">
        <div class="pg-bar" style="margin-bottom:0.65rem;">
          <input type="text" id="mcpFilterInput" class="pg-input" placeholder="Search 58 MCP tools (e.g. stylus, cron, prayer, sqlite)..." />
        </div>
        <div class="mcp-split">
          <div id="mcpToolList" class="tool-list">Loading MCP tools...</div>
          <div>
            <div id="mcpToolDesc" style="font-size:0.8rem;color:var(--muted);margin-bottom:0.5rem;">Select a tool from the list.</div>
            <textarea id="mcpArgsInput" class="pg-body" placeholder="{}">{}</textarea>
            <div style="display:flex;gap:0.5rem;margin-bottom:0.65rem;">
              <button type="button" id="mcpCallBtn" class="pg-run">Call MCP Tool</button>
            </div>
            <pre id="mcpOut" class="pg-out">MCP JSON-RPC output will appear here.</pre>
          </div>
        </div>
      </div>
    </section>

    <section class="grid" aria-label="Gateway Namespaces">
      <article class="card">
        <h3>WebCode &amp; 14 IDEs <span>/mcp/webcode</span></h3>
        <p>Formatting, AST inspection, SQLite/C/C++ recipes, algorithm templates, and catalog across Python, C, C++, Rust, Go, JS, TS, SQLite, Bash, HTML, Lua, Ruby, PHP, and Markdown.</p>
      </article>
      <article class="card">
        <h3>Compress Targets <span>/mcp/compress</span></h3>
        <p>Bitrate targets, CRF settings, FFmpeg CLI commands, resolution scaling, PDF plans, and lossless SVG sanitization.</p>
      </article>
      <article class="card">
        <h3>WebOffice Math <span>/mcp/weboffice</span></h3>
        <p>Spreadsheet AST formula evaluation, matrix transforms, tabular schema inference, slide generation, and 25-country tax profiles.</p>
      </article>
      <article class="card">
        <h3>Stylus &amp; Diagrams <span>/mcp/stylus</span></h3>
        <p>Markdown &harr; Stylus block AST conversion, Mermaid flow SVG rendering, WCAG contrast scoring, and LaTeX parsing.</p>
      </article>
      <article class="card">
        <h3>Miqat Astronomy <span>/mcp/miqat</span></h3>
        <p>Daily and 30-day schedules across 11,500+ global cities, Qibla bearing, lunar crescent visibility, and Hijri conversion.</p>
      </article>
      <article class="card">
        <h3>Pipelines &amp; Dev Tools <span>/mcp/utility</span></h3>
        <p>Batch multi-step pipeline (/v1/batch), WebDrop transfer rooms, JWT decoder, 5-field cron parser, timestamp inspector, regex, diffs, and hashes.</p>
      </article>
      <article class="card">
        <h3>Browser WebMCP &amp; PIN Bridge <span>?mcp_pin=</span></h3>
        <p>Every subdomain exposes <code>ui_get_state</code>, <code>ui_read_screen</code>, <code>ui_navigate</code>, <code>ui_interact</code>, and <code>storage_control</code> client-side. Pair via <code>https://&lt;site&gt;.xicae.dev/?mcp_pin=482910</code> + <code>wss://api.xicae.dev/webdrop/ws?room=mcp-pin-482910</code>.</p>
      </article>
    </section>

    <footer>
      <div>&copy; 2026-2027 Xicae</div>
      <div class="foot-links">
        <a href="https://xicae.dev">xicae.dev</a>
        <a href="https://xicae.com">xicae.com</a>
        <a href="https://xicae.org">xicae.org</a>
        <a href="/.well-known/mcp/server-card.json">MCP Card</a>
        <a href="/stats">Status</a>
      </div>
    </footer>
  </main>

  <script>
    const CFGS = {
      cli: 'npx xicae-mcp install',
      json: JSON.stringify({ mcpServers: { xicae: { url: 'https://api.xicae.dev/mcp' } } }, null, 2),
      ns: '/mcp/miqat  |  /mcp/compress  |  /mcp/webcode  |  /mcp/weboffice  |  /mcp/stylus  |  /mcp/utility'
    };
    const cfgPre = document.getElementById('cfgPre');
    document.querySelectorAll('[data-cfg]').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelectorAll('[data-cfg]').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        cfgPre.textContent = CFGS[b.dataset.cfg];
      });
    });
    document.getElementById('copyCfgBtn').addEventListener('click', async function() {
      try { await navigator.clipboard.writeText(cfgPre.textContent); this.textContent = 'Copied'; setTimeout(() => this.textContent = 'Copy', 1200); } catch {}
    });

    const PRESETS = [
      { method: 'GET', url: '/v1/prayer-times?city=london', body: '' },
      { method: 'GET', url: '/v1/webcode/ides', body: '' },
      { method: 'POST', url: '/v1/stylus/markdown-to-blocks', body: JSON.stringify({ markdown: '# Release Plan\\n- [x] Gateway Ready\\n> Edge isolated' }, null, 2) },
      { method: 'GET', url: '/v1/webdrop/room', body: '' },
      { method: 'POST', url: '/v1/batch', body: JSON.stringify({ steps: [{ route: '/v1/utility/time' }, { route: '/v1/crypto?action=sha256&text=xicae' }] }, null, 2) },
      { method: 'GET', url: '/v1/utility/cron?expression=*/15%20*%20*%20*%20*', body: '' },
      { method: 'POST', url: '/v1/utility/jwt', body: JSON.stringify({ token: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ4aWNhZSIsImlhdCI6MTgwMDAwMDAwMH0.sig' }, null, 2) },
      { method: 'GET', url: '/v1/crypto?action=sha256&text=xicae', body: '' }
    ];
    let currentMethod = 'GET';
    const methodEl = document.getElementById('pgMethod');
    const urlEl = document.getElementById('pgUrl');
    const bodyEl = document.getElementById('pgBody');
    const outEl = document.getElementById('pgOut');
    const statusEl = document.getElementById('pgStatus');

    document.querySelectorAll('#pgPresets .mini-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#pgPresets .mini-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const p = PRESETS[Number(btn.dataset.idx)];
        currentMethod = p.method;
        methodEl.textContent = p.method;
        urlEl.value = p.url;
        bodyEl.style.display = p.method === 'POST' ? 'block' : 'none';
        bodyEl.value = p.body;
      });
    });

    document.getElementById('copyCurlBtn').addEventListener('click', async function() {
      const base = location.origin;
      const cmd = currentMethod === 'POST'
        ? 'curl -s -X POST "' + base + urlEl.value + '" -H "Content-Type: application/json" -d ' + JSON.stringify(bodyEl.value || '{}')
        : 'curl -s "' + base + urlEl.value + '"';
      try { await navigator.clipboard.writeText(cmd); this.textContent = 'Copied'; setTimeout(() => this.textContent = 'Copy cURL', 1200); } catch {}
    });

    document.getElementById('pgRunBtn').addEventListener('click', async () => {
      statusEl.textContent = 'Running...';
      outEl.textContent = 'Fetching...';
      const t0 = performance.now();
      try {
        const opts = { method: currentMethod, headers: {} };
        if (currentMethod === 'POST') { opts.headers['Content-Type'] = 'application/json'; opts.body = bodyEl.value || '{}'; }
        const res = await fetch(urlEl.value, opts);
        const ms = Math.round(performance.now() - t0);
        statusEl.textContent = res.status + ' ' + res.statusText + ' (' + ms + 'ms)';
        const text = await res.text();
        try { outEl.textContent = JSON.stringify(JSON.parse(text), null, 2); } catch { outEl.textContent = text; }
      } catch (err) {
        statusEl.textContent = 'Error';
        outEl.textContent = String(err);
      }
    });

    // Tri-Mode Switch + Solve Runner + Live MCP Explorer
    const solvePane = document.getElementById('solvePane');
    const restPane = document.getElementById('restPane');
    const mcpPane = document.getElementById('mcpPane');
    const modeSolveBtn = document.getElementById('modeSolveBtn');
    const modeRestBtn = document.getElementById('modeRestBtn');
    const modeMcpBtn = document.getElementById('modeMcpBtn');
    const solveInput = document.getElementById('solveInput');
    const solveOut = document.getElementById('solveOut');
    let mcpTools = [];
    let selectedTool = null;

    function setMode(m) {
      [modeSolveBtn, modeRestBtn, modeMcpBtn].forEach(b => b.classList.remove('active'));
      solvePane.style.display = m === 'solve' ? 'block' : 'none';
      restPane.style.display = m === 'rest' ? 'block' : 'none';
      mcpPane.style.display = m === 'mcp' ? 'block' : 'none';
      if (m === 'solve') modeSolveBtn.classList.add('active');
      if (m === 'rest') modeRestBtn.classList.add('active');
      if (m === 'mcp') modeMcpBtn.classList.add('active');
    }

    async function runSolve() {
      statusEl.textContent = 'Solving...';
      solveOut.textContent = 'Running...';
      const t0 = performance.now();
      try {
        const res = await fetch('/v1/solve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ task: solveInput.value || '' })
        });
        const ms = Math.round(performance.now() - t0);
        statusEl.textContent = res.status + ' (' + ms + 'ms)';
        solveOut.textContent = JSON.stringify(await res.json(), null, 2);
      } catch (err) {
        statusEl.textContent = 'Error';
        solveOut.textContent = String(err);
      }
    }

    document.querySelectorAll('#solveChips [data-solve]').forEach(btn => {
      btn.addEventListener('click', () => {
        solveInput.value = btn.dataset.solve;
        runSolve();
      });
    });
    document.getElementById('solveRunBtn').addEventListener('click', runSolve);

    modeSolveBtn.addEventListener('click', () => setMode('solve'));
    modeRestBtn.addEventListener('click', () => setMode('rest'));
    modeMcpBtn.addEventListener('click', async () => {
      setMode('mcp');
      if (mcpTools.length === 0) await loadMcpTools();
    });

    async function loadMcpTools() {
      const listEl = document.getElementById('mcpToolList');
      try {
        const res = await fetch('/mcp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream' },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} })
        });
        const data = await res.json();
        mcpTools = data?.result?.tools || [];
        renderMcpList('');
      } catch (e) {
        listEl.textContent = 'Failed to load MCP tools: ' + e;
      }
    }

    function renderMcpList(q) {
      const listEl = document.getElementById('mcpToolList');
      const term = (q || '').trim().toLowerCase();
      const items = term ? mcpTools.filter(t => (t.name + ' ' + (t.description || '')).toLowerCase().includes(term)) : mcpTools;
      listEl.innerHTML = '';
      items.forEach(t => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'tool-item' + (selectedTool?.name === t.name ? ' active' : '');
        b.textContent = t.name;
        b.addEventListener('click', () => {
          selectedTool = t;
          document.getElementById('mcpToolDesc').textContent = t.description || t.name;
          const props = t.inputSchema?.properties || {};
          const sample = {};
          for (const k of Object.keys(props)) sample[k] = props[k].type === 'number' ? 1 : '';
          document.getElementById('mcpArgsInput').value = JSON.stringify(sample, null, 2);
          renderMcpList(document.getElementById('mcpFilterInput').value);
        });
        listEl.appendChild(b);
      });
    }

    document.getElementById('mcpFilterInput').addEventListener('input', (e) => renderMcpList(e.target.value));
    document.getElementById('mcpCallBtn').addEventListener('click', async () => {
      if (!selectedTool) return;
      const mcpOut = document.getElementById('mcpOut');
      statusEl.textContent = 'Calling MCP...';
      const t0 = performance.now();
      try {
        const args = JSON.parse(document.getElementById('mcpArgsInput').value || '{}');
        const res = await fetch('/mcp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream' },
          body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: selectedTool.name, arguments: args } })
        });
        const ms = Math.round(performance.now() - t0);
        statusEl.textContent = res.status + ' MCP (' + ms + 'ms)';
        mcpOut.textContent = JSON.stringify(await res.json(), null, 2);
      } catch (err) {
        statusEl.textContent = 'Error';
        mcpOut.textContent = String(err);
      }
    });
  </script>
</body>
</html>`;
}
