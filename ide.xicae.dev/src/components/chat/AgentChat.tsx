import React, { useState, useEffect, useRef } from 'react';
import { invokeCommand, listenToEvent } from '../../lib/tauri.ts';
import { ChatInput } from './ChatInput.tsx';
import { ToolApprovalCard } from './ToolApprovalCard.tsx';
import type { AgentType, ChatMessage } from '../../lib/types.ts';

export const AgentChat: React.FC = () => {
  const [agent, setAgent] = useState<AgentType>('antigravity');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      role: 'system',
      content: 'Workspace initialized. Antigravity, Claude Code, and OpenCode ready. Type /plu:rea:rea to run REA reverse engineering skills.',
      agent: 'antigravity',
      timestamp: Date.now(),
    },
  ]);
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text: string) => {
    const sessionId = `sess-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      agent,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setStreaming(true);

    const agentMsgId = `a-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: agentMsgId, role: 'agent', content: '', agent, timestamp: Date.now() },
    ]);

    const unlistenToken = await listenToEvent<string>(`agent-token-${sessionId}`, (token) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === agentMsgId ? { ...m, content: m.content + token } : m))
      );
    });

    const unlistenDone = await listenToEvent(`agent-done-${sessionId}`, () => {
      setStreaming(false);
      unlistenToken();
      unlistenDone();
    });

    try {
      await invokeCommand('agent_send_message', {
        req: { session_id: sessionId, agent, message: text, workspace_path: '.' },
      });
    } catch {
      setStreaming(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-background overflow-hidden">
      {/* Agent Selector */}
      <header className="h-12 border-b border-border bg-surface px-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400 font-medium">Active Agent:</span>
          <select
            value={agent}
            onChange={(e) => setAgent(e.target.value as AgentType)}
            className="bg-surface-elevated text-xs text-zinc-200 border border-border rounded px-2 py-1 focus:outline-none"
          >
            <option value="antigravity">Antigravity (agy gRPC)</option>
            <option value="claude">Claude Code (stream-json)</option>
            <option value="opencode">OpenCode</option>
          </select>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span className="text-[11px] text-zinc-400 font-mono">Ready</span>
        </div>
      </header>

      {/* Message List */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col max-w-[90%] ${
              m.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
            }`}
          >
            <div
              className={`p-3 rounded-lg text-xs leading-relaxed break-words whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-primary text-white'
                  : m.role === 'system'
                  ? 'bg-surface-elevated text-zinc-400 border border-border w-full'
                  : 'bg-surface text-zinc-200 border border-border'
              }`}
            >
              {m.content || (streaming && m.role === 'agent' ? 'Thinking...' : '')}
            </div>

            {m.toolCall && (
              <ToolApprovalCard
                toolName={m.toolCall.toolName}
                args={m.toolCall.arguments}
                status={m.toolCall.status}
                onApprove={() => {}}
                onReject={() => {}}
              />
            )}
          </div>
        ))}
      </div>

      <ChatInput onSend={handleSend} disabled={streaming} />
    </div>
  );
};
