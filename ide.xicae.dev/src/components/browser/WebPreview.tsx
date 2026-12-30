import React, { useState } from 'react';
import { RotateCw, Smartphone, Tablet, Monitor, ExternalLink, Globe } from 'lucide-react';

export const WebPreview: React.FC = () => {
  const [url, setUrl] = useState('http://localhost:1420');
  const [currentUrl, setCurrentUrl] = useState('http://localhost:1420');
  const [viewportMode, setViewportMode] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [key, setKey] = useState(0);

  const reload = () => {
    setKey((prev) => prev + 1);
  };

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    let target = url.trim();
    if (!target.startsWith('http://') && !target.startsWith('https://')) {
      target = 'http://' + target;
    }
    setCurrentUrl(target);
    setUrl(target);
    reload();
  };

  const viewportWidthClass = {
    mobile: 'max-w-[375px]',
    tablet: 'max-w-[768px]',
    desktop: 'max-w-full',
  }[viewportMode];

  return (
    <div className="flex flex-col h-full w-full bg-background overflow-hidden">
      {/* Top Address & Control Bar */}
      <header className="h-12 bg-surface border-b border-border px-3 flex items-center gap-2 shrink-0">
        <form onSubmit={handleNavigate} className="flex-1 flex items-center gap-1.5 bg-background border border-border rounded-lg px-2 min-h-[44px]">
          <Globe size={15} className="text-zinc-400 shrink-0" />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="http://localhost:1420"
            className="flex-1 bg-transparent text-xs text-zinc-100 focus:outline-none font-mono"
          />
        </form>

        <button
          type="button"
          onClick={reload}
          className="touch-target p-2 text-zinc-400 hover:text-zinc-100 transition-colors flex items-center justify-center shrink-0"
          aria-label="Reload preview"
        >
          <RotateCw size={16} />
        </button>

        <div className="hidden sm:flex items-center gap-1 border-l border-border pl-2 shrink-0">
          <button
            type="button"
            onClick={() => setViewportMode('mobile')}
            className={`touch-target p-2 rounded transition-colors ${
              viewportMode === 'mobile' ? 'text-primary bg-surface-elevated' : 'text-zinc-400 hover:text-zinc-200'
            }`}
            aria-label="Mobile viewport"
          >
            <Smartphone size={16} />
          </button>
          <button
            type="button"
            onClick={() => setViewportMode('tablet')}
            className={`touch-target p-2 rounded transition-colors ${
              viewportMode === 'tablet' ? 'text-primary bg-surface-elevated' : 'text-zinc-400 hover:text-zinc-200'
            }`}
            aria-label="Tablet viewport"
          >
            <Tablet size={16} />
          </button>
          <button
            type="button"
            onClick={() => setViewportMode('desktop')}
            className={`touch-target p-2 rounded transition-colors ${
              viewportMode === 'desktop' ? 'text-primary bg-surface-elevated' : 'text-zinc-400 hover:text-zinc-200'
            }`}
            aria-label="Desktop viewport"
          >
            <Monitor size={16} />
          </button>
        </div>

        <a
          href={currentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="touch-target p-2 text-zinc-400 hover:text-zinc-100 transition-colors flex items-center justify-center shrink-0"
          aria-label="Open in external browser"
        >
          <ExternalLink size={16} />
        </a>
      </header>

      {/* Frame Container */}
      <div className="flex-1 bg-zinc-950 flex items-center justify-center overflow-auto p-2">
        <div className={`w-full h-full ${viewportWidthClass} transition-all duration-200 rounded-lg overflow-hidden border border-border shadow-xl bg-white`}>
          <iframe
            key={key}
            src={currentUrl}
            title="Integrated Web Preview"
            className="w-full h-full border-none"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          />
        </div>
      </div>
    </div>
  );
};
