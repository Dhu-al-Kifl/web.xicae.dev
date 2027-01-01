import { spawn } from 'child_process';
import assert from 'assert';
import fs from 'fs';

function saveScreenshot(filename, dataBase64) {
  const buf = Buffer.from(dataBase64, 'base64');
  const dirs = [
    '/home/sir/.gemini/antigravity/brain/82dc7c29-8689-4482-b0a6-a6dbad7a32d3/screenshots',
    '/home/sir/.gemini/antigravity/brain/97dcb051-5e0a-48e4-acfb-996a1abbd5f9/screenshots',
    './screenshots',
  ];
  for (const dir of dirs) {
    try {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(`${dir}/${filename}`, buf);
    } catch (e) {}
  }
}

async function ensureServer(port = 4338) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/`);
    if (res.ok) return null;
  } catch (e) {}

  console.log(`📡 Spawning preview server on port ${port}...`);
  const srv = spawn('npx', ['astro', 'preview', '--port', String(port), '--host', '127.0.0.1'], {
    cwd: process.cwd(),
    stdio: 'ignore',
  });

  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/`);
      if (res.ok) return srv;
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Failed to start preview server on port ${port}`);
}

async function getWsUrl(port, retries = 35) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json`);
      if (res.ok) {
        const list = await res.json();
        const target = list.find((t) => t.type === 'page' && !t.url.startsWith('chrome-extension://'));
        if (target && target.webSocketDebuggerUrl) return target.webSocketDebuggerUrl;
      }
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Failed to connect to CDP on port ${port}`);
}

async function runBrowserTests() {
  console.log('================================================================');
  console.log('🚀 RUNNING WORKSPACE BROWSER & INTERACTIVITY SUITE');
  console.log('================================================================\n');

  const serverProcess = await ensureServer(4338);

  const port = 9270;
  const chrome = spawn(
    'google-chrome',
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      '--remote-allow-origins=*',
      '--no-sandbox',
      '--disable-gpu',
      '--window-size=1440,900',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  await new Promise((r) => setTimeout(r, 1500));

  try {
    const wsUrl = await getWsUrl(port);
    const ws = new globalThis.WebSocket(wsUrl);

    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', reject, { once: true });
    });

    let id = 1;
    const pending = new Map();
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const cb = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) cb.reject(new Error(JSON.stringify(msg.error)));
        else cb.resolve(msg.result);
      }
    });

    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const msgId = id++;
        pending.set(msgId, { resolve, reject });
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });

    await send('Page.enable');
    await send('Runtime.enable');

    // -------------------------------------------------------------
    // 1. Landing Page Audit
    // -------------------------------------------------------------
    console.log('👉 1. Testing Landing Page (pSEO, Anti-Slop, Single CTA, Scratchpad Hero)...');
    await send('Page.navigate', { url: 'http://127.0.0.1:4338/' });
    await new Promise((r) => setTimeout(r, 1500));

    const landingAudit = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const body = document.body.innerText.toLowerCase();
          const h1List = Array.from(document.querySelectorAll('h1'));
          const ctas = Array.from(document.querySelectorAll('a[href="/app"]'));
          const blacklist = [
            'sovereign', 'epigma', 'beast', 'delve', 'unleash', 'revolutionize',
            'tapestry', 'elevate', 'holistic', 'seamless', 'robust', 'paradigm',
            'powerhouse', 'game-changer', 'bespoke', 'effortlessly', 'unparalleled',
            'testament', 'paramount', 'intricate', 'multifaceted'
          ];
          const foundBlacklist = blacklist.filter(w => body.includes(w));
          const scratchpad = document.getElementById('landingScratchpadContainer');
          const scratchpadTitle = document.getElementById('scratchpadTitle')?.textContent.trim();
          const scratchpadTodos = document.querySelectorAll('#scratchpadBlocks input[type="checkbox"]');

          return {
            h1Count: h1List.length,
            h1Text: h1List[0]?.innerText.trim(),
            ctaCount: ctas.length,
            foundBlacklist,
            hasZeroBlacklist: foundBlacklist.length === 0,
            hasComparisonTable: !!document.querySelector('table'),
            hasScratchpad: !!scratchpad,
            scratchpadTitle,
            hasScratchpadTodos: scratchpadTodos.length >= 2,
          };
        })()
      `,
      returnByValue: true,
    });

    console.log('   Landing Audit:', landingAudit.result.value);
    assert.strictEqual(landingAudit.result.value.h1Count, 1, 'Must have exactly one H1');
    assert.strictEqual(landingAudit.result.value.ctaCount, 1, 'Single Source of Action: exactly one primary CTA');
    assert.strictEqual(landingAudit.result.value.hasZeroBlacklist, true, 'Zero banned buzzwords allowed');
    assert.strictEqual(landingAudit.result.value.hasComparisonTable, true, 'Must display Notion comparison table');
    assert.strictEqual(landingAudit.result.value.hasScratchpad, true, 'Must display interactive hero scratchpad');
    assert.strictEqual(landingAudit.result.value.hasScratchpadTodos, true, 'Scratchpad must have interactive todo blocks');

    const landingShot = await send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('landing_verified.png', landingShot.data);
    console.log('   ✓ Saved Landing Screenshot: landing_verified.png');

    // -------------------------------------------------------------
    // 2. Workspace App Audit (/app)
    // -------------------------------------------------------------
    console.log('👉 2. Testing Workspace App Loading & Block Architecture (/app)...');
    await send('Page.navigate', { url: 'http://127.0.0.1:4338/app' });
    await new Promise((r) => setTimeout(r, 2000));

    const appAudit = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const title = document.getElementById('pageTitleInput')?.textContent.trim();
          const blocks = Array.from(document.querySelectorAll('.block-wrapper'));
          const callout = document.querySelector('.callout-icon');
          const katexHtml = document.querySelector('.katex-html');
          const codePre = document.querySelector('pre.block-content');
          const table = document.querySelector('table');
          const checkboxes = Array.from(document.querySelectorAll('.todo-checkbox'));
          const sidebarTree = document.getElementById('sidebarPageTree');
          const pagesCount = sidebarTree ? sidebarTree.children.length : 0;
          const banner = document.getElementById('pageCoverBanner');
          const fontBtn = document.getElementById('fontSwitcherBtn');

          return {
            title,
            blocksCount: blocks.length,
            hasCallout: !!callout,
            hasKatexMath: !!katexHtml,
            hasCodeSnippet: !!codePre,
            hasTable: !!table,
            todoCount: checkboxes.length,
            sidebarPagesCount: pagesCount,
            hasBannerElement: !!banner,
            hasFontSwitcher: !!fontBtn
          };
        })()
      `,
      returnByValue: true,
    });

    console.log('   App Audit:', appAudit.result.value);
    assert.strictEqual(appAudit.result.value.title, 'Getting Started with Stylus');
    assert(appAudit.result.value.blocksCount >= 10, 'Must render rich block list');
    assert(appAudit.result.value.hasKatexMath, 'KaTeX equations must be rendered');
    assert(appAudit.result.value.hasCodeSnippet, 'Code blocks must be rendered');
    assert(appAudit.result.value.hasTable, 'Tables must be rendered');
    assert(appAudit.result.value.hasFontSwitcher, 'Font switcher must be present');

    // -------------------------------------------------------------
    // 3. Interactivity: Checkbox Toggle & Persistence Event
    // -------------------------------------------------------------
    console.log('👉 3. Testing Interactive Todo Checkboxes & Persistence Event...');
    const interactAudit = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const firstCheckbox = document.querySelector('.todo-checkbox');
          const initialState = firstCheckbox ? firstCheckbox.checked : false;
          firstCheckbox?.click();
          const afterClickState = firstCheckbox ? firstCheckbox.checked : false;

          // Toggle Full Width
          const article = document.getElementById('documentArticle');
          const wasFull = article?.classList.contains('max-w-full');
          document.getElementById('toggleWidthBtn')?.click();
          const nowFull = article?.classList.contains('max-w-full');

          return {
            checkboxToggled: initialState !== afterClickState,
            widthToggled: wasFull !== nowFull
          };
        })()
      `,
      returnByValue: true,
    });

    console.log('   Interactivity Audit:', interactAudit.result.value);
    assert.strictEqual(interactAudit.result.value.checkboxToggled, true, 'Checkbox must toggle state');
    assert.strictEqual(interactAudit.result.value.widthToggled, true, 'Width toggle must switch layout');

    // -------------------------------------------------------------
    // 4. Header Customization: Cover Banner, Emoji Popover & Typography
    // -------------------------------------------------------------
    console.log('👉 4. Testing Header Customization (Typography, Cover Banner, Emoji)...');
    const headerAudit = await send('Runtime.evaluate', {
      expression: `
        (() => {
          try {
            // Typography Switch to Mono
            const docArticle = document.getElementById('documentArticle');
            window.dispatchEvent(new CustomEvent('change-font', { detail: { font: 'mono' } }));
            const isMono = docArticle?.classList.contains('font-mono');

            // Open Emoji Picker & Select an Emoji
            const iconBtn = document.getElementById('pageIconBtn');
            iconBtn?.click();
            const emojiPicker = document.getElementById('emojiPickerPopover');
            const hasEmojiPicker = !!emojiPicker && emojiPicker.innerText.includes('Random');
            
            // Click first emoji button inside picker
            const firstEmojiBtn = emojiPicker?.querySelector('.grid button');
            firstEmojiBtn?.click();
            const updatedIcon = iconBtn?.textContent?.trim();

            // Add Cover Banner via trigger button
            const addCoverBtn = document.getElementById('addCoverBtn');
            addCoverBtn?.click();
            const coverPicker = document.getElementById('coverPickerPopover');
            const hasCoverPicker = !!coverPicker && coverPicker.innerText.includes('Cover Banner');
            // Click first cover preset
            const firstCoverBtn = coverPicker?.querySelector('[style*="linear-gradient"]')?.closest('button');
            firstCoverBtn?.click();

            const banner = document.getElementById('pageCoverBanner');
            const hasCover = banner && !banner.classList.contains('hidden');
            const hasFloatingIcon = iconBtn && iconBtn.classList.contains('-mt-8');
            const addCoverHidden = document.getElementById('addCoverBtn')?.classList.contains('hidden');

            return {
              isMono,
              hasEmojiPicker,
              updatedIcon,
              hasCoverPicker,
              hasCover,
              hasFloatingIcon,
              addCoverHidden
            };
          } catch (err) {
            return { error: err.message, stack: err.stack };
          }
        })()
      `,
      returnByValue: true,
    });

    console.log('   Header Customization Audit:', headerAudit.result.value);
    assert.strictEqual(headerAudit.result.value.isMono, true, 'Must apply font-mono on typography switch');
    assert.strictEqual(headerAudit.result.value.hasEmojiPicker, true, 'Emoji picker popover must open on icon click');
    assert.strictEqual(headerAudit.result.value.hasCoverPicker, true, 'Cover picker popover must open on add cover click');
    assert.strictEqual(headerAudit.result.value.hasCover, true, 'Cover banner must be rendered after selection');
    assert.strictEqual(headerAudit.result.value.hasFloatingIcon, true, 'Icon must dynamically float over cover banner');
    assert.strictEqual(headerAudit.result.value.addCoverHidden, true, 'Add cover button must hide when cover is active');

    // -------------------------------------------------------------
    // 5. 1-Click Workspace Templates & Reactive Database Block
    // -------------------------------------------------------------
    console.log('👉 5. Testing 1-Click Workspace Templates & Reactive Database Block...');
    const templateAudit = await send('Runtime.evaluate', {
      expression: `
        (() => {
          // Create Daily Taskboard page from template
          window.dispatchEvent(new CustomEvent('create-from-template', { detail: { templateId: 'taskboard' } }));
          return new Promise((resolve) => {
            setTimeout(() => {
              const title = document.getElementById('pageTitleInput')?.textContent.trim();
              const dbBlock = document.querySelector('.database-block');
              const isKanban = dbBlock?.innerText.includes('To Do') && dbBlock?.innerText.includes('In Progress');
              const hasSwimlanes = document.querySelectorAll('[data-status-id]').length >= 3;
              const hasTableBtn = Array.from(document.querySelectorAll('.database-block button')).some(b => b.innerText.includes('Table'));
              const hasKanbanBtn = Array.from(document.querySelectorAll('.database-block button')).some(b => b.innerText.includes('Kanban'));

              // Test 1: Advance Kanban card from To Do to In Progress using arrow button
              const todoLane = document.querySelector('[data-status-id="todo"]');
              const inProgressLane = document.querySelector('[data-status-id="in_progress"]');
              const initialTodoCount = todoLane ? todoLane.querySelectorAll('.group[draggable="true"]').length : 0;
              const initialProgressCount = inProgressLane ? inProgressLane.querySelectorAll('.group[draggable="true"]').length : 0;

              const advanceBtn = todoLane?.querySelector('.move-next-btn');
              advanceBtn?.click();

              const currentTodoLane = document.querySelector('[data-status-id="todo"]');
              const currentProgressLane = document.querySelector('[data-status-id="in_progress"]');
              const afterTodoCount = currentTodoLane ? currentTodoLane.querySelectorAll('.group[draggable="true"]').length : 0;
              const afterProgressCount = currentProgressLane ? currentProgressLane.querySelectorAll('.group[draggable="true"]').length : 0;
              const cardMoved = (initialTodoCount - afterTodoCount === 1) && (afterProgressCount - initialProgressCount === 1);

              // Test 2: Switch to Table view
              const tableBtn = Array.from(document.querySelectorAll('.database-block button')).find(b => b.innerText.includes('Table'));
              tableBtn?.click();

              const tableEl = document.querySelector('.database-block table');
              const hasTableRendered = !!tableEl;

              // Test 3: Cycle status pill in table view
              const firstPill = document.querySelector('.database-block table button[title*="cycle"]');
              const pillBefore = firstPill?.textContent?.trim();
              firstPill?.click();
              const pillAfter = document.querySelector('.database-block table button[title*="cycle"]')?.textContent?.trim();
              const pillCycled = pillBefore !== pillAfter;

              // Test 4: Add new row in table view
              const initialRowsCount = document.querySelectorAll('.database-block table tbody tr').length;
              const addRowBtn = Array.from(document.querySelectorAll('.database-block button')).find(b => b.innerText.includes('New Row'));
              addRowBtn?.click();
              const afterRowsCount = document.querySelectorAll('.database-block table tbody tr').length;
              const rowAdded = afterRowsCount === initialRowsCount + 1;

              // Test 5: Row Peek Modal interaction
              const peekBtn = document.querySelector('.database-block table .row-peek-btn');
              peekBtn?.click();
              const overlay = document.getElementById('rowPeekModalOverlay');
              const hasPeekModal = !!overlay;
              const notesEditor = overlay?.querySelector('.notes-editor');
              if (notesEditor) {
                notesEditor.textContent = 'Verified Row Note';
                notesEditor.dispatchEvent(new Event('input', { bubbles: true }));
              }
              const closePeekBtn = overlay?.querySelector('.close-peek-btn');
              closePeekBtn?.click();
              const peekClosed = !document.getElementById('rowPeekModalOverlay');

              resolve({
                title,
                hasDbBlock: !!dbBlock,
                isKanban,
                hasSwimlanes,
                hasTableBtn,
                hasKanbanBtn,
                cardMoved,
                hasTableRendered,
                pillCycled,
                rowAdded,
                hasPeekModal,
                peekClosed
              });
            }, 600);
          });
        })()
      `,
      awaitPromise: true,
      returnByValue: true,
    });

    console.log('   Template & Database Audit:', templateAudit.result.value);
    assert.strictEqual(templateAudit.result.value.title, 'Daily Taskboard', 'Must load Taskboard template');
    assert.strictEqual(templateAudit.result.value.hasDbBlock, true, 'Must render database block');
    assert.strictEqual(templateAudit.result.value.isKanban, true, 'Database must render in Kanban view initially');
    assert.strictEqual(templateAudit.result.value.hasSwimlanes, true, 'Must display status swimlanes');
    assert.strictEqual(templateAudit.result.value.cardMoved, true, 'Card must advance swimlanes when move button clicked');
    assert.strictEqual(templateAudit.result.value.hasTableRendered, true, 'Database must switch to table view on click');
    assert.strictEqual(templateAudit.result.value.pillCycled, true, 'Status pill must cycle immediately when clicked');
    assert.strictEqual(templateAudit.result.value.rowAdded, true, 'New row must be inserted when New Row clicked');
    assert.strictEqual(templateAudit.result.value.hasPeekModal, true, 'Row peek modal must open on Open button click');
    assert.strictEqual(templateAudit.result.value.peekClosed, true, 'Row peek modal must close properly');

    // -------------------------------------------------------------
    // 6. Search Modal (Cmd+K)
    // -------------------------------------------------------------
    console.log('👉 6. Testing Client-Side Full-Text Search (Cmd+K)...');
    const searchAudit = await send('Runtime.evaluate', {
      expression: `
        (() => {
          document.getElementById('quickSearchBtn')?.click();
          const modal = document.getElementById('searchModal');
          const isModalOpen = modal && !modal.classList.contains('hidden');

          const input = document.getElementById('searchInput');
          if (input) {
            input.value = 'Roadmap';
            input.dispatchEvent(new Event('input', { bubbles: true }));
          }

          const results = Array.from(document.querySelectorAll('#searchResultsContainer > div'));
          const foundMatch = results.some(r => r.innerText.includes('Roadmap'));

          modal?.click();

          return {
            isModalOpen,
            resultsCount: results.length,
            foundMatch
          };
        })()
      `,
      returnByValue: true,
    });

    console.log('   Search Audit:', searchAudit.result.value);
    assert.strictEqual(searchAudit.result.value.isModalOpen, true, 'Search modal must open');
    assert.strictEqual(searchAudit.result.value.foundMatch, true, 'Search must find "Roadmap" subpage');

    const appShot = await send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('workspace_verified.png', appShot.data);
    console.log('   ✓ Saved Workspace Screenshot: workspace_verified.png');

    ws.close();
    chrome.kill();
    if (serverProcess) serverProcess.kill();

    console.log('\n================================================================');
    console.log('🎉 ALL BROWSER & INTERACTIVITY TESTS PASSED WITH 100% SUCCESS');
    console.log('================================================================\n');
    process.exit(0);
  } catch (err) {
    console.error('Browser Test Failed:', err);
    chrome.kill();
    if (serverProcess) serverProcess.kill();
    process.exit(1);
  }
}

runBrowserTests();
