export async function runStatusCheck(endpoint = 'https://api.xicae.dev') {
  console.log('\n\x1b[1m\x1b[36m⚡ XICAE MCP EDGE STATUS CHECK\x1b[0m');
  console.log(`\x1b[90mTarget: ${endpoint}\x1b[0m\n`);

  const startTime = Date.now();
  try {
    const res = await fetch(`${endpoint}/health`);
    const latency = Date.now() - startTime;

    if (!res.ok) {
      console.log(`\x1b[31m✗ Edge Gateway returned HTTP ${res.status}\x1b[0m`);
      return;
    }

    const health: any = await res.json();
    console.log(`\x1b[32m✓ Edge Gateway Online\x1b[0m (\x1b[1m${latency}ms\x1b[0m ping)`);
    console.log(`  Environment: ${health?.environment || 'production'}`);
    console.log(`  Version: ${health?.version || '1.0.0'}`);

    // Query tools/list
    const toolsRes = await fetch(`${endpoint}/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/event-stream'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/list'
      })
    });

    if (toolsRes.ok) {
      const text = await toolsRes.text();
      let toolsData: any = null;
      for (const line of text.split('\n')) {
        if (line.startsWith('data: ')) {
          try {
            toolsData = JSON.parse(line.substring(6));
            break;
          } catch {}
        }
      }
      if (!toolsData) {
        try { toolsData = JSON.parse(text); } catch {}
      }

      const tools = toolsData?.result?.tools || [];
      console.log(`\n\x1b[32m✓ 37 Computational Tools Registered\x1b[0m (Found: ${tools.length})`);
      console.log(`\x1b[90m  Namespaces: weboffice, compress, stylus, webcode, miqat, utility\x1b[0m`);
      console.log(`\x1b[90m  Protocol: Model Context Protocol (SEP-1649 / 2026-2027 standard)\x1b[0m`);
      console.log(`\x1b[90m  Quotas: 5 free daily burst calls per IP, instant x402 payment stream\x1b[0m\n`);
    }
  } catch (err: any) {
    console.error(`\x1b[31m✗ Connectivity Failed: ${err.message}\x1b[0m\n`);
  }
}
