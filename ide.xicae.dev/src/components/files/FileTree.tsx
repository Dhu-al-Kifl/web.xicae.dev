import React, { useState, useEffect } from 'react';
import { Folder, File, RefreshCw, ChevronRight, ChevronDown, Plus, Trash2 } from 'lucide-react';
import { invokeCommand } from '../../lib/tauri.ts';
import type { FileEntry } from '../../lib/types.ts';

interface FileTreeProps {
  onSelectFile?: (path: string) => void;
}

export const FileTree: React.FC<FileTreeProps> = ({ onSelectFile }) => {
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPath, setCurrentPath] = useState('.');

  const loadDirectory = async (dir: string) => {
    setLoading(true);
    try {
      const data = await invokeCommand<FileEntry[]>('fs_list_dir', { dirPath: dir });
      setEntries(data);
      setCurrentPath(dir);
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDirectory('.');
  }, []);

  const handleCreateFile = async () => {
    const filename = prompt('Enter new file name:');
    if (!filename?.trim()) return;
    const target = currentPath === '.' ? filename.trim() : `${currentPath}/${filename.trim()}`;
    try {
      await invokeCommand('fs_create_file', { filePath: target });
      loadDirectory(currentPath);
    } catch (e) {
      alert(String(e));
    }
  };

  const handleDelete = async (e: React.MouseEvent, path: string) => {
    e.stopPropagation();
    if (!confirm(`Delete ${path}?`)) return;
    try {
      await invokeCommand('fs_delete_path', { targetPath: path });
      loadDirectory(currentPath);
    } catch (err) {
      alert(String(err));
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-background p-3 overflow-hidden select-none">
      <header className="flex items-center justify-between pb-3 border-b border-border shrink-0">
        <div className="flex items-center gap-1 text-xs font-mono text-zinc-300 truncate">
          <Folder size={15} className="text-primary shrink-0" />
          <span className="truncate">{currentPath}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCreateFile}
            className="touch-target p-2 text-zinc-400 hover:text-zinc-100 transition-colors"
            aria-label="New file"
          >
            <Plus size={15} />
          </button>
          <button
            type="button"
            onClick={() => loadDirectory(currentPath)}
            disabled={loading}
            className="touch-target p-2 text-zinc-400 hover:text-zinc-100 transition-colors"
            aria-label="Refresh directory"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto py-2 space-y-0.5">
        {currentPath !== '.' && (
          <button
            type="button"
            onClick={() => loadDirectory('.')}
            className="touch-target w-full flex items-center gap-2 px-2 py-1.5 text-xs text-zinc-400 hover:bg-surface rounded text-left"
          >
            <ChevronDown size={14} />
            <span>.. (Up one level)</span>
          </button>
        )}

        {entries.map((entry) => (
          <div
            key={entry.path}
            onClick={() => {
              if (entry.is_dir) {
                loadDirectory(entry.path);
              } else if (onSelectFile) {
                onSelectFile(entry.path);
              }
            }}
            className="group touch-target w-full flex items-center justify-between px-2 py-2 text-xs text-zinc-300 hover:bg-surface rounded text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 truncate">
              {entry.is_dir ? (
                <>
                  <ChevronRight size={14} className="text-zinc-500 shrink-0" />
                  <Folder size={15} className="text-primary shrink-0" />
                </>
              ) : (
                <>
                  <span className="w-3.5" />
                  <File size={15} className="text-zinc-400 shrink-0" />
                </>
              )}
              <span className="truncate font-mono">{entry.name}</span>
            </div>

            <div className="flex items-center gap-2 shrink-0 ml-2">
              {!entry.is_dir && (
                <span className="text-[10px] text-zinc-500 font-mono">
                  {entry.size > 1024 ? `${(entry.size / 1024).toFixed(1)}K` : `${entry.size}B`}
                </span>
              )}
              <button
                type="button"
                onClick={(e) => handleDelete(e, entry.path)}
                className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-red-400 transition-opacity"
                aria-label="Delete item"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
