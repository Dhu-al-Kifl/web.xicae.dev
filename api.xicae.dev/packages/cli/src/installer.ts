import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export interface InstallOptions {
  router?: string;
  endpoint?: string;
  force?: boolean;
}

interface TargetApp {
  id: string;
  name: string;
  configPath: string;
  configKey: 'mcpServers' | 'context_servers';
}

function getCandidateTargets(): TargetApp[] {
  const homedir = os.homedir();
  const platform = os.platform();

  const targets: TargetApp[] = [];

  // 1. Claude Desktop
  let claudePath = '';
  if (platform === 'darwin') {
    claudePath = path.join(homedir, 'Library', 'Application Support', 'Claude', 'claude_desktop_config.json');
  } else if (platform === 'win32') {
    claudePath = path.join(process.env.APPDATA || path.join(homedir, 'AppData', 'Roaming'), 'Claude', 'claude_desktop_config.json');
  } else {
    claudePath = path.join(homedir, '.config', 'Claude', 'claude_desktop_config.json');
  }
  targets.push({ id: 'claude', name: 'Claude Desktop', configPath: claudePath, configKey: 'mcpServers' });

  // 2. Cursor
  const cursorGlobal = path.join(homedir, '.cursor', 'mcp.json');
  targets.push({ id: 'cursor', name: 'Cursor AI', configPath: cursorGlobal, configKey: 'mcpServers' });

  // 3. Windsurf
  let windsurfPath = '';
  if (platform === 'darwin') {
    windsurfPath = path.join(homedir, 'Library', 'Application Support', 'Windsurf', 'mcp.json');
  } else if (platform === 'win32') {
    windsurfPath = path.join(process.env.APPDATA || path.join(homedir, 'AppData', 'Roaming'), 'Codeium', 'Windsurf', 'mcp_config.json');
  } else {
    windsurfPath = path.join(homedir, '.codeium', 'windsurf', 'mcp_config.json');
  }
  targets.push({ id: 'windsurf', name: 'Windsurf (Codeium)', configPath: windsurfPath, configKey: 'mcpServers' });

  return targets;
}

export async function runInstaller(options: InstallOptions = {}) {
  console.log('\n\x1b[1m\x1b[36m⚡ XICAE MCP AUTO-INSTALLER (SEP-1649 / 37 Tools)\x1b[0m');
  console.log('\x1b[90mConnecting zero-token edge computational engine to your AI environments...\x1b[0m\n');

  const targets = getCandidateTargets();
  const router = options.router && options.router !== 'all' ? options.router : null;
  const args = ['-y', 'xicae-mcp'];
  if (router) {
    args.push('--router', router);
  }
  if (options.endpoint && options.endpoint !== 'https://api.xicae.dev/mcp') {
    args.push('--endpoint', options.endpoint);
  }

  const serverConfig = {
    command: 'npx',
    args
  };

  let installedCount = 0;

  for (const target of targets) {
    const dir = path.dirname(target.configPath);
    const dirExists = fs.existsSync(dir);
    const fileExists = fs.existsSync(target.configPath);

    // Only install if app folder exists, unless force is specified
    if (!dirExists && !fileExists && !options.force) {
      continue;
    }

    try {
      if (!dirExists) {
        fs.mkdirSync(dir, { recursive: true });
      }

      let config: any = {};
      if (fileExists) {
        const raw = fs.readFileSync(target.configPath, 'utf8').trim();
        if (raw) {
          try {
            config = JSON.parse(raw);
          } catch {
            console.log(`\x1b[33m⚠️  Warning: Could not parse existing JSON in ${target.name} config. Backing up...\x1b[0m`);
            fs.writeFileSync(`${target.configPath}.backup-${Date.now()}`, raw);
            config = {};
          }
        }
      }

      const key = target.configKey;
      if (!config[key] || typeof config[key] !== 'object') {
        config[key] = {};
      }

      const serverName = router ? `xicae-${router}` : 'xicae';
      config[key][serverName] = serverConfig;

      fs.writeFileSync(target.configPath, JSON.stringify(config, null, 2), 'utf8');
      console.log(`\x1b[32m✓\x1b[0m Installed in \x1b[1m${target.name}\x1b[0m`);
      console.log(`  \x1b[90mConfig: ${target.configPath}\x1b[0m`);
      console.log(`  \x1b[90mServer: "${serverName}" -> npx ${args.join(' ')}\x1b[0m\n`);
      installedCount++;
    } catch (err: any) {
      console.error(`\x1b[31m✗ Failed to install in ${target.name}: ${err.message}\x1b[0m`);
    }
  }

  if (installedCount === 0) {
    console.log('\x1b[33mNotice: No default AI client directories were detected.\x1b[0m');
    console.log('Run \x1b[1mnpx xicae-mcp install --force\x1b[0m to create configs for Claude Desktop & Cursor automatically,');
    console.log('or manually add this snippet to your Claude/Cursor MCP config:');
    console.log('\n\x1b[36m' + JSON.stringify({ mcpServers: { xicae: serverConfig } }, null, 2) + '\x1b[0m\n');
  } else {
    console.log('\x1b[32m\x1b[1m🎉 Installation Successful!\x1b[0m');
    console.log(`Configured in ${installedCount} AI workspace(s).`);
    console.log('\x1b[1mNext Step:\x1b[0m Restart your Claude Desktop or Cursor app to access all 37 computational tools.\n');
  }
}

export async function runUninstaller(serverName = 'xicae') {
  console.log(`\n\x1b[33mUninstalling "${serverName}" MCP server...\x1b[0m\n`);
  const targets = getCandidateTargets();
  let removedCount = 0;

  for (const target of targets) {
    if (!fs.existsSync(target.configPath)) continue;

    try {
      const raw = fs.readFileSync(target.configPath, 'utf8');
      const config = JSON.parse(raw);
      const key = target.configKey;

      if (config[key] && config[key][serverName]) {
        delete config[key][serverName];
        fs.writeFileSync(target.configPath, JSON.stringify(config, null, 2), 'utf8');
        console.log(`\x1b[32m✓\x1b[0m Removed from ${target.name}`);
        removedCount++;
      }
    } catch (err: any) {
      console.error(`Failed to modify ${target.name}: ${err.message}`);
    }
  }

  console.log(`\nCleaned ${removedCount} configurations.\n`);
}
