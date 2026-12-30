import React, { useState, useEffect } from 'react';
import { Save, FileCode, X } from 'lucide-react';
import { invokeCommand } from '../../lib/tauri.ts';

interface OpenFile {
  path: string;
  name: string;
  content: string;
  isModified: boolean;
}

interface CodeEditorProps {
  initialPath?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({ initialPath }) => {
  const [files, setFiles] = useState<OpenFile[]>([
    {
      path: 'src/main.rs',
      name: 'main.rs',
      content: 'fn main() {\n    println!("Hello from Xicae Mobile IDE!");\n}',
      isModified: false,
    },
  ]);
  const [activeIdx, setActiveIdx] = useState(0);
  const activeFile = files[activeIdx];

  useEffect(() => {
    if (!initialPath) return;
    const existing = files.findIndex((f) => f.path === initialPath);
    if (existing >= 0) {
      setActiveIdx(existing);
    } else {
      invokeCommand<string>('fs_read_file', { filePath: initialPath })
        .then((content) => {
          const name = initialPath.split('/').pop() || initialPath;
          setFiles((prev) => [...prev, { path: initialPath, name, content, isModified: false }]);
          setActiveIdx(files.length);
        })
        .catch(() => {});
    }
  }, [initialPath]);

  const handleContentChange = (val: string) => {
    setFiles((prev) =>
      prev.map((f, i) => (i === activeIdx ? { ...f, content: val, isModified: true } : f))
    );
  };

  const saveCurrentFile = async () => {
    if (!activeFile) return;
    try {
      await invokeCommand('fs_write_file', {
        filePath: activeFile.path,
        content: activeFile.content,
      });
      setFiles((prev) =>
        prev.map((f, i) => (i === activeIdx ? { ...f, isModified: false } : f))
      );
    } catch {
      // Handled
    }
  };

  const closeTab = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    if (files.length <= 1) return;
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    if (activeIdx >= idx && activeIdx > 0) {
      setActiveIdx(activeIdx - 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      saveCurrentFile();
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-background overflow-hidden" onKeyDown={handleKeyDown}>
      <header className="h-10 bg-surface border-b border-border flex items-center justify-between px-2 shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto">
          {files.map((f, i) => (
            <div
              key={f.path}
              onClick={() => setActiveIdx(i)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-t transition-colors cursor-pointer select-none ${
                i === activeIdx
                  ? 'bg-background text-zinc-100 border-t border-x border-border font-medium'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <FileCode size={13} className="text-primary" />
              <span>{f.name}</span>
              {f.isModified && <span className="w-1.5 h-1.5 rounded-full bg-accent" />}
              {files.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => closeTab(e, i)}
                  className="hover:text-red-400 p-0.5 ml-1"
                >
                  <X size={11} />
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={saveCurrentFile}
          disabled={!activeFile?.isModified}
          className="touch-target flex items-center gap-1 px-3 py-1 text-xs rounded bg-surface-elevated text-zinc-300 hover:text-zinc-100 disabled:opacity-40 transition-colors"
          aria-label="Save file"
        >
          <Save size={14} />
          <span className="hidden sm:inline">Save</span>
        </button>
      </header>

      <div className="flex-1 flex overflow-hidden font-mono text-xs">
        <div className="w-10 bg-surface/50 border-r border-border p-2 text-zinc-600 select-none text-right font-mono">
          {(activeFile?.content || '').split('\n').map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        <textarea
          value={activeFile?.content || ''}
          onChange={(e) => handleContentChange(e.target.value)}
          spellCheck={false}
          className="flex-1 bg-transparent p-2 text-zinc-100 focus:outline-none resize-none leading-relaxed font-mono"
        />
      </div>

      <footer className="h-6 bg-surface border-t border-border px-3 flex items-center justify-between text-[10px] font-mono text-zinc-500 shrink-0 select-none">
        <span>{activeFile?.path || 'Untitled'}</span>
        <span>{(activeFile?.content || '').length} chars · {(activeFile?.content || '').split('\n').length} lines</span>
      </footer>
    </div>
  );
};
