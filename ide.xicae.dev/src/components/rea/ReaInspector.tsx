import React, { useState, useEffect } from 'react';
import { Shield, Cpu, Package, Layers, FileSearch, AlertTriangle } from 'lucide-react';
import { invokeCommand } from '../../lib/tauri.ts';
import type { ApkAnalysisResult, ReaSkillInfo } from '../../lib/types.ts';

export const ReaInspector: React.FC = () => {
  const [apkPath, setApkPath] = useState('');
  const [result, setResult] = useState<ApkAnalysisResult | null>(null);
  const [skills, setSkills] = useState<ReaSkillInfo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    invokeCommand<ReaSkillInfo[]>('rea_list_skills').then(setSkills).catch(() => {});
  }, []);

  const handleAnalyze = async () => {
    if (!apkPath.trim()) return;
    setLoading(true);
    try {
      const data = await invokeCommand<ApkAnalysisResult>('rea_analyze_apk', { apkPath: apkPath.trim() });
      setResult(data);
    } catch (err) {
      alert(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-background p-3 overflow-y-auto">
      <header className="mb-3">
        <div className="flex items-center gap-2 mb-1">
          <Shield size={18} className="text-accent" />
          <h2 className="text-sm font-semibold text-zinc-100">REA · Reverse Engineering</h2>
        </div>
        <p className="text-xs text-zinc-400">Static inspection for APKs, Hermes bytecode, and native ELF libraries.</p>
      </header>

      <div className="flex gap-2 mb-3">
        <input
          type="text"
          value={apkPath}
          onChange={(e) => setApkPath(e.target.value)}
          placeholder="/path/to/target.apk..."
          className="flex-1 bg-surface text-xs rounded-lg px-3 py-2 border border-border focus:outline-none focus:border-primary text-zinc-100 min-h-[44px]"
        />
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={loading || !apkPath.trim()}
          className="touch-target px-4 py-2 bg-accent text-zinc-950 font-medium text-xs rounded-lg hover:bg-emerald-400 disabled:opacity-50 transition-colors flex items-center gap-1.5 shrink-0"
        >
          <FileSearch size={14} />
          <span>{loading ? 'Analyzing...' : 'Analyze'}</span>
        </button>
      </div>

      {result && (
        <div className="space-y-3 mb-4">
          <div className="p-3 bg-surface rounded-lg border border-border">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                <Package size={14} className="text-primary" />
                <span>Target: {result.package_name} ({result.total_dex_files} DEX)</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {result.frameworks.map((f) => (
                <span key={f} className="px-2 py-0.5 text-[11px] rounded bg-primary/20 text-primary border border-primary/30">
                  {f}
                </span>
              ))}
              {result.has_hermes_bytecode && (
                <span className="px-2 py-0.5 text-[11px] rounded bg-purple-500/20 text-purple-400 border border-purple-500/30">
                  Hermes v{result.hermes_version ?? 'Unknown'}
                </span>
              )}
            </div>
          </div>

          {result.security_warnings.length > 0 && (
            <div className="p-2.5 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-xs text-yellow-400 space-y-1">
              {result.security_warnings.map((w) => (
                <div key={w} className="flex items-center gap-1.5 text-[11px]">
                  <AlertTriangle size={13} className="shrink-0" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 bg-surface rounded-lg border border-border text-xs">
              <div className="flex items-center gap-1.5 font-medium text-zinc-300 mb-2">
                <Cpu size={14} className="text-accent" />
                <span>Native Libraries ({result.native_libraries.length})</span>
              </div>
              <ul className="space-y-1 text-zinc-400 font-mono text-[11px] max-h-28 overflow-y-auto">
                {result.native_libraries.map((lib) => (
                  <li key={lib} className="truncate">• {lib}</li>
                ))}
              </ul>
            </div>

            <div className="p-3 bg-surface rounded-lg border border-border text-xs">
              <div className="flex items-center gap-1.5 font-medium text-zinc-300 mb-2">
                <Layers size={14} className="text-yellow-400" />
                <span>Permissions ({result.permissions.length})</span>
              </div>
              <ul className="space-y-1 text-zinc-400 font-mono text-[11px] max-h-28 overflow-y-auto">
                {result.permissions.map((perm) => (
                  <li key={perm} className="truncate">• {perm.replace('android.permission.', '')}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <section className="mt-auto pt-3 border-t border-border">
        <h3 className="text-xs font-semibold text-zinc-300 mb-2">Active REA Skills</h3>
        <div className="space-y-1.5">
          {skills.map((s) => (
            <div key={s.name} className="p-2 bg-surface-elevated rounded border border-border flex flex-col">
              <span className="text-xs font-mono text-primary font-medium">{s.name}</span>
              <span className="text-[11px] text-zinc-400 mt-0.5">{s.description}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
