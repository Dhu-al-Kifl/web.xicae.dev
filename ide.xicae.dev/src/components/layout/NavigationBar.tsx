import React from 'react';
import { MessageSquare, Terminal, Code2, Globe, ShieldAlert, FolderTree, Settings } from 'lucide-react';
import type { ActiveTab } from '../../lib/types.ts';

interface NavigationBarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

export const NavigationBar: React.FC<NavigationBarProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'chat' as ActiveTab, label: 'Chat', icon: MessageSquare },
    { id: 'terminal' as ActiveTab, label: 'Shell', icon: Terminal },
    { id: 'editor' as ActiveTab, label: 'Code', icon: Code2 },
    { id: 'browser' as ActiveTab, label: 'Web', icon: Globe },
    { id: 'rea' as ActiveTab, label: 'REA', icon: ShieldAlert },
    { id: 'files' as ActiveTab, label: 'Files', icon: FolderTree },
    { id: 'settings' as ActiveTab, label: 'Config', icon: Settings },
  ];

  return (
    <nav className="w-full bg-surface border-t md:border-t-0 md:border-r border-border flex md:flex-col items-center justify-around md:justify-start md:w-16 md:py-3 select-none z-30 shrink-0">
      <div className="hidden md:flex items-center justify-center w-12 h-12 mb-4 font-mono font-bold text-primary tracking-wider text-sm">
        XICAE
      </div>

      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`touch-target flex flex-col md:flex-row items-center justify-center w-full md:w-12 md:h-12 rounded-lg transition-colors my-1 ${
              isActive
                ? 'text-primary bg-surface-elevated font-medium'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
            aria-label={tab.label}
          >
            <Icon size={20} />
            <span className="text-[10px] md:hidden mt-0.5">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
