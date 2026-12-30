import React, { useState } from 'react';
import { Terminal, Bot, Shield, CheckCircle, Key } from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const [shellPath, setShellPath] = useState('/system/bin/sh');
  const [reaEngine, setReaEngine] = useState('embedded');
  const [apiKey, setApiKey] = useState('');
  const [autoApproveRead, setAutoApproveRead] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem('xicae_shell_path', shellPath);
    localStorage.setItem('xicae_rea_engine', reaEngine);
    localStorage.setItem('xicae_api_key', apiKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex flex-col h-full w-full bg-background p-4 overflow-y-auto">
      <header className="mb-4 pb-2 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">Environment & Preferences</h2>
          <p className="text-xs text-zinc-400">Configure agents, PTY shell path, and REA reverse engineering mode.</p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="touch-target px-4 py-1.5 bg-primary hover:bg-primary-hover text-white text-xs font-medium rounded-lg transition-colors"
        >
          {saved ? 'Saved!' : 'Save'}
        </button>
      </header>

      <div className="space-y-4 max-w-lg">
        {/* Terminal Configuration */}
        <section className="p-3 bg-surface rounded-lg border border-border">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200 mb-2">
            <Terminal size={15} className="text-primary" />
            <span>Terminal & Shell</span>
          </div>
          <label className="block text-[11px] text-zinc-400 mb-1">Shell Executable Path</label>
          <input
            type="text"
            value={shellPath}
            onChange={(e) => setShellPath(e.target.value)}
            placeholder="/system/bin/sh or /bin/bash"
            className="w-full bg-background text-xs text-zinc-100 rounded px-3 py-2 border border-border focus:outline-none focus:border-primary min-h-[44px]"
          />
          <p className="text-[10px] text-zinc-500 mt-1">
            Android default: /system/bin/sh. Linux desktop: /bin/bash.
          </p>
        </section>

        {/* API Credentials */}
        <section className="p-3 bg-surface rounded-lg border border-border">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200 mb-2">
            <Key size={15} className="text-yellow-400" />
            <span>Model API Credentials</span>
          </div>
          <label className="block text-[11px] text-zinc-400 mb-1">API Key (OpenCode / Anthropic / Gemini)</label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            className="w-full bg-background text-xs text-zinc-100 rounded px-3 py-2 border border-border focus:outline-none focus:border-primary min-h-[44px]"
          />
        </section>

        {/* Agents Configuration */}
        <section className="p-3 bg-surface rounded-lg border border-border">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200 mb-2">
            <Bot size={15} className="text-accent" />
            <span>Agent Policies</span>
          </div>
          <label className="flex items-center gap-3 touch-target cursor-pointer">
            <input
              type="checkbox"
              checked={autoApproveRead}
              onChange={(e) => setAutoApproveRead(e.target.checked)}
              className="w-4 h-4 rounded text-primary focus:ring-0 bg-background border-border"
            />
            <span className="text-xs text-zinc-300">Auto-approve read-only inspections</span>
          </label>
        </section>

        {/* REA Reverse Engineering MCP */}
        <section className="p-3 bg-surface rounded-lg border border-border">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200 mb-2">
            <Shield size={15} className="text-purple-400" />
            <span>REA · Reverse Engineering Mode</span>
          </div>
          <select
            value={reaEngine}
            onChange={(e) => setReaEngine(e.target.value)}
            className="w-full bg-background text-xs text-zinc-100 rounded px-3 py-2 border border-border focus:outline-none min-h-[44px]"
          >
            <option value="embedded">Native Rust + C Analyzer (Zero overhead)</option>
            <option value="mcp-stdio">External REA MCP Server (stdio launcher)</option>
            <option value="proot-ubuntu">Ubuntu Proot Container</option>
          </select>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-accent">
            <CheckCircle size={12} />
            <span>REA skills loaded in .agents/skills/</span>
          </div>
        </section>
      </div>
    </div>
  );
};
