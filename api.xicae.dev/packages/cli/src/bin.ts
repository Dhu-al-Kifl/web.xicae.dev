#!/usr/bin/env node
import { runInstaller, runUninstaller } from './installer.js';
import { runStdioServer } from './server.js';
import { runStatusCheck } from './status.js';
import { runBrowserPinBridge } from './bridge.js';

const args = process.argv.slice(2);
const command = args[0] || '';

function printHelp() {
  console.log(`
\x1b[1m\x1b[36mXicae MCP CLI & Stdio Bridge\x1b[0m
Zero-token edge computational engine for AI agents (37 deterministic tools).

\x1b[1mUSAGE:\x1b[0m
  npx xicae-mcp                     Start stdio server (for Claude Desktop / Cursor)
  npx xicae-mcp bridge --pin <PIN>  Pair stdio directly to any open *.xicae.dev/?mcp_pin=<PIN> browser tab
  npx xicae-mcp bridge --room <ID>  Pair stdio to a custom ?mcp_room=<ID> browser tab
  npx xicae-mcp install             Auto-configure Claude Desktop, Cursor & Windsurf
  npx xicae-mcp uninstall           Remove Xicae MCP from all detected configs
  npx xicae-mcp status              Check edge gateway health, ping & tool count
  npx xicae-mcp test                Run self-test over stdio and edge gateway

\x1b[1mOPTIONS:\x1b[0m
  --router <name>                   Scope to specific router (weboffice, compress, stylus, etc.)
  --endpoint <url>                  Custom gateway endpoint (default: https://api.xicae.dev)
  --apiKey <key>                    Optional API Key or x402 wallet token
  --force                           Create app config directories if missing
  --help, -h                        Show this help message
`);
}

function parseArg(flag: string): string | undefined {
  const idx = args.indexOf(flag);
  if (idx !== -1 && idx + 1 < args.length) {
    return args[idx + 1];
  }
  return undefined;
}

const hasFlag = (flag: string) => args.includes(flag);

async function main() {
  if (hasFlag('--help') || hasFlag('-h') || command === 'help') {
    printHelp();
    return;
  }

  if (command === 'bridge' || hasFlag('--pin') || hasFlag('--room')) {
    await runBrowserPinBridge({
      pin: parseArg('--pin'),
      room: parseArg('--room'),
      wsBase: parseArg('--ws'),
    });
    return;
  }

  if (command === 'install') {
    await runInstaller({
      router: parseArg('--router'),
      endpoint: parseArg('--endpoint'),
      force: hasFlag('--force')
    });
    return;
  }

  if (command === 'uninstall') {
    const router = parseArg('--router');
    const name = router ? `xicae-${router}` : 'xicae';
    await runUninstaller(name);
    return;
  }

  if (command === 'status') {
    const endpoint = parseArg('--endpoint') || 'https://api.xicae.dev';
    await runStatusCheck(endpoint);
    return;
  }

  if (command === 'test') {
    console.log('Running Xicae MCP stdio test...');
    await runStatusCheck(parseArg('--endpoint') || 'https://api.xicae.dev');
    return;
  }

  // Default: Run as MCP stdio server
  await runStdioServer({
    endpoint: parseArg('--endpoint'),
    router: parseArg('--router'),
    apiKey: parseArg('--apiKey') || process.env.XICAE_API_KEY
  });
}

main().catch((err) => {
  console.error('[xicae-mcp fatal error]:', err.message);
  process.exit(1);
});
