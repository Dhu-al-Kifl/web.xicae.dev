import React, { useState } from 'react';
import { NavigationBar } from './NavigationBar.tsx';
import { AgentChat } from '../chat/AgentChat.tsx';
import { PtyTerminal } from '../terminal/PtyTerminal.tsx';
import { CodeEditor } from '../editor/CodeEditor.tsx';
import { WebPreview } from '../browser/WebPreview.tsx';
import { ReaInspector } from '../rea/ReaInspector.tsx';
import { FileTree } from '../files/FileTree.tsx';
import { SettingsModal } from '../settings/SettingsModal.tsx';
import type { ActiveTab } from '../../lib/types.ts';

export const AppShell: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [selectedFilePath, setSelectedFilePath] = useState<string | undefined>(undefined);

  const renderActiveView = () => {
    switch (activeTab) {
      case 'chat':
        return <AgentChat />;
      case 'terminal':
        return <PtyTerminal />;
      case 'editor':
        return <CodeEditor initialPath={selectedFilePath} />;
      case 'browser':
        return <WebPreview />;
      case 'rea':
        return <ReaInspector />;
      case 'files':
        return (
          <FileTree
            onSelectFile={(path) => {
              setSelectedFilePath(path);
              setActiveTab('editor');
            }}
          />
        );
      case 'settings':
        return <SettingsModal />;
      default:
        return <AgentChat />;
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-screen bg-background overflow-hidden">
      {/* Mobile Top Bar */}
      <header className="h-10 bg-surface border-b border-border flex md:hidden items-center justify-between px-3 select-none shrink-0">
        <span className="font-mono font-bold text-xs tracking-wider text-primary">XICAE IDE</span>
        <span className="text-[11px] font-mono text-zinc-400 capitalize">{activeTab}</span>
      </header>

      {/* Main View Area */}
      <main className="flex-1 overflow-hidden relative flex">
        {/* On desktop: show dual split pane if wide enough */}
        <div className="flex-1 h-full w-full overflow-hidden flex">
          <div className="flex-1 h-full overflow-hidden">{renderActiveView()}</div>

          {/* Desktop auxiliary side panel for quick terminal toggle */}
          <div className="hidden lg:flex flex-col w-96 border-l border-border h-full bg-surface">
            <div className="h-9 border-b border-border px-3 flex items-center justify-between font-mono text-xs text-zinc-300">
              <span>Attached Terminal</span>
              <span className="text-[10px] text-accent">Active</span>
            </div>
            <div className="flex-1 overflow-hidden">
              <PtyTerminal />
            </div>
          </div>
        </div>
      </main>

      {/* Navigation (Bottom on Mobile, Left Sidebar on Desktop) */}
      <NavigationBar activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};
