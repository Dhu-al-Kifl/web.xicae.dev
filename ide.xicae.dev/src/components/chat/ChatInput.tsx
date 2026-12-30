import React, { useState } from 'react';
import { Send } from 'lucide-react';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, disabled }) => {
  const [text, setText] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = [
    { cmd: '/plu:rea:rea ', desc: 'Reverse engineer binary or APK with REA' },
    { cmd: '/plu:rea:rea find the APK of com.example.app and analyze permissions', desc: 'Inspect APK permissions' },
    { cmd: '/plu:rea:rea check if app uses Hermes or Flutter', desc: 'Framework detector' },
  ];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const submit = () => {
    if (!text.trim() || disabled) return;
    onSend(text.trim());
    setText('');
    setShowSuggestions(false);
  };

  const applySuggestion = (cmd: string) => {
    setText(cmd);
    setShowSuggestions(false);
  };

  return (
    <div className="relative p-2 bg-surface border-t border-border w-full">
      {showSuggestions && (
        <div className="absolute bottom-full left-2 right-2 mb-1 bg-surface-elevated border border-border rounded-lg shadow-lg overflow-hidden z-20">
          <div className="px-3 py-1.5 text-xs text-zinc-400 font-mono border-b border-border">
            Available Skills & Shortcuts
          </div>
          {suggestions.map((s) => (
            <button
              key={s.cmd}
              type="button"
              onClick={() => applySuggestion(s.cmd)}
              className="w-full text-left px-3 py-2 hover:bg-zinc-800 transition-colors flex flex-col touch-target justify-center"
            >
              <span className="text-xs font-mono text-primary font-medium">{s.cmd}</span>
              <span className="text-[11px] text-zinc-400">{s.desc}</span>
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setShowSuggestions(e.target.value.startsWith('/'));
          }}
          onKeyDown={handleKeyDown}
          placeholder="Ask Antigravity, Claude Code or type /plu:rea:rea..."
          rows={1}
          disabled={disabled}
          className="flex-1 bg-background text-zinc-100 text-sm rounded-lg px-3 py-2 border border-border focus:outline-none focus:border-primary resize-none min-h-[44px]"
        />

        <button
          type="button"
          onClick={submit}
          disabled={!text.trim() || disabled}
          className="touch-target w-11 h-11 flex items-center justify-center rounded-lg bg-primary text-white hover:bg-primary-hover disabled:opacity-40 disabled:hover:bg-primary transition-colors shrink-0"
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};
