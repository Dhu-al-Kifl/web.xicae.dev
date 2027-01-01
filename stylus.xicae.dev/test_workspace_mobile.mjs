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

async function runMobileTests() {
  console.log('================================================================');
  console.log('📱 RUNNING MULTI-VIEWPORT MOBILE ERGONOMICS & OVERFLOW SUITE');
  console.log('================================================================\n');

  const serverProcess = await ensureServer(4338);

  const port = 9275;
  const chrome = spawn(
    'google-chrome',
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      '--remote-allow-origins=*',
      '--no-sandbox',
      '--disable-gpu',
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

    const viewports = [
      { name: 'Samsung Galaxy Compact', width: 360, height: 780 },
      { name: 'iPhone SE', width: 375, height: 667 },
      { name: 'iPhone 14', width: 390, height: 844 },
      { name: 'Google Pixel 8', width: 412, height: 915 },
      { name: 'iPhone Pro Max', width: 428, height: 926 },
    ];

    // -------------------------------------------------------------
    // 1. Mobile Landing Page Viewports (360px - 428px)
    // -------------------------------------------------------------
    console.log('👉 1. Testing Landing Page Across 5 Mobile Viewports (Zero Overflow)...');
    await send('Page.navigate', { url: 'http://127.0.0.1:4338/' });
    await new Promise((r) => setTimeout(r, 1200));

    for (const vp of viewports) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 3,
        mobile: true,
        hasTouch: true,
      });
      await new Promise((r) => setTimeout(r, 200));

      const res = await send('Runtime.evaluate', {
        expression: `
          (() => {
            const docWidth = document.documentElement.scrollWidth;
            const winWidth = window.innerWidth;
            return {
              viewport: '${vp.name} (${vp.width}x${vp.height})',
              docWidth,
              winWidth,
              hasOverflow: docWidth > winWidth
            };
          })()
        `,
        returnByValue: true,
      });

      console.log('   Landing Check:', res.result.value);
      assert.strictEqual(res.result.value.hasOverflow, false, `Landing must have 0 overflow on ${vp.name}`);
    }

    // -------------------------------------------------------------
    // 2. Mobile Workspace App Viewports (360px - 428px)
    // -------------------------------------------------------------
    console.log('👉 2. Testing Workspace App Across 5 Mobile Viewports (Zero Overflow)...');
    await send('Page.navigate', { url: 'http://127.0.0.1:4338/app' });
    await new Promise((r) => setTimeout(r, 1500));

    for (const vp of viewports) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 3,
        mobile: true,
        hasTouch: true,
      });
      await new Promise((r) => setTimeout(r, 200));

      const res = await send('Runtime.evaluate', {
        expression: `
          (() => {
            const docWidth = document.documentElement.scrollWidth;
            const winWidth = window.innerWidth;
            return {
              viewport: '${vp.name} (${vp.width}x${vp.height})',
              docWidth,
              winWidth,
              hasOverflow: docWidth > winWidth
            };
          })()
        `,
        returnByValue: true,
      });

      console.log('   App Check:', res.result.value);
      assert.strictEqual(res.result.value.hasOverflow, false, `App must have 0 overflow on ${vp.name}`);
    }

    // -------------------------------------------------------------
    // 3. Mobile Touch Targets & Drawer Navigation (360px)
    // -------------------------------------------------------------
    console.log('👉 3. Testing 44px Touch Targets & Mobile Drawer (360px Compact)...');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 360,
      height: 780,
      deviceScaleFactor: 3,
      mobile: true,
      hasTouch: true,
    });
    await new Promise((r) => setTimeout(r, 300));

    const drawerTest = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const sidebar = document.getElementById('workspaceSidebar');
          const toggleBtn = document.getElementById('toggleSidebarBtn');
          const closeBtn = document.getElementById('closeSidebarBtn');

          const initialHidden = sidebar ? sidebar.classList.contains('-translate-x-full') : false;

          // Open drawer
          toggleBtn?.click();
          const afterOpenVisible = sidebar ? !sidebar.classList.contains('-translate-x-full') : false;

          // Close drawer
          closeBtn?.click();
          const afterCloseHidden = sidebar ? sidebar.classList.contains('-translate-x-full') : false;

          // Check mobile touch targets (min 44px)
          const dockButtons = Array.from(document.querySelectorAll('#mobileQuickDock button'));
          const dock44px = dockButtons.every(b => {
            const rect = b.getBoundingClientRect();
            return rect.width >= 43.5 && rect.height >= 43.5;
          });

          const toggleBtnRect = toggleBtn?.getBoundingClientRect();
          const toggle44px = toggleBtnRect ? toggleBtnRect.width >= 43.5 && toggleBtnRect.height >= 43.5 : false;

          const closeBtnRect = closeBtn?.getBoundingClientRect();
          const close44px = closeBtnRect ? closeBtnRect.width >= 43.5 && closeBtnRect.height >= 43.5 : false;

          const themeBtn = document.getElementById('themeToggleBtn');
          const themeBtnRect = themeBtn?.getBoundingClientRect();
          const theme44px = themeBtnRect ? themeBtnRect.width >= 43.5 && themeBtnRect.height >= 43.5 : false;

          const fontBtn = document.getElementById('fontSwitcherBtn');
          const fontBtnRect = fontBtn?.getBoundingClientRect();
          const font44px = fontBtnRect ? fontBtnRect.width >= 43.5 && fontBtnRect.height >= 43.5 : false;

          const allTouchTargets44px = dock44px && toggle44px && close44px && theme44px && font44px;

          return {
            initialHidden,
            afterOpenVisible,
            afterCloseHidden,
            dockButtonsCount: dockButtons.length,
            dock44px,
            toggle44px,
            close44px,
            theme44px,
            font44px,
            allTouchTargets44px
          };
        })()
      `,
      returnByValue: true,
    });

    console.log('   Drawer & Touch Targets:', drawerTest.result.value);
    assert.strictEqual(drawerTest.result.value.afterOpenVisible, true, 'Drawer must open on toggle click');
    assert.strictEqual(drawerTest.result.value.afterCloseHidden, true, 'Drawer must close on close click');
    assert.strictEqual(drawerTest.result.value.allTouchTargets44px, true, 'All mobile buttons must have >= 44px touch targets');

    // -------------------------------------------------------------
    // 4. Mobile Database Block Responsiveness
    // -------------------------------------------------------------
    console.log('👉 4. Testing Mobile Database Kanban Block on 360px Screen...');
    const mobileDbTest = await send('Runtime.evaluate', {
      expression: `
        (() => {
          window.dispatchEvent(new CustomEvent('create-from-template', { detail: { templateId: 'taskboard' } }));
          return new Promise((resolve) => {
            setTimeout(() => {
              const docWidth = document.documentElement.scrollWidth;
              const winWidth = window.innerWidth;
              const dbBlock = document.querySelector('.database-block');
              const hasSwimlanes = document.querySelectorAll('[data-status-id]').length >= 3;

              resolve({
                docWidth,
                winWidth,
                hasOverflow: docWidth > winWidth,
                hasDbBlock: !!dbBlock,
                hasSwimlanes
              });
            }, 600);
          });
        })()
      `,
      awaitPromise: true,
      returnByValue: true,
    });

    console.log('   Mobile Database Kanban Check:', mobileDbTest.result.value);
    assert.strictEqual(mobileDbTest.result.value.hasOverflow, false, 'Mobile Kanban board must have zero document overflow');
    assert.strictEqual(mobileDbTest.result.value.hasDbBlock, true, 'Kanban block must render on mobile');

    const mobileShot = await send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('mobile_verified.png', mobileShot.data);
    console.log('   ✓ Saved Mobile Verified Screenshot: mobile_verified.png');

    ws.close();
    chrome.kill();
    if (serverProcess) serverProcess.kill();

    console.log('\n================================================================');
    console.log('🎉 ALL MOBILE ERGONOMICS TESTS PASSED WITH 100% SUCCESS');
    console.log('================================================================\n');
    process.exit(0);
  } catch (err) {
    console.error('Mobile Test Failed:', err);
    chrome.kill();
    if (serverProcess) serverProcess.kill();
    process.exit(1);
  }
}

runMobileTests();
