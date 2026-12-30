import React from 'react';
import { Check, X, Terminal, Shield } from 'lucide-react';

interface ToolApprovalCardProps {
  toolName: string;
  args: Record<string, unknown>;
  onApprove: () => void;
  onReject: () => void;
  status?: 'pending' | 'approved' | 'rejected' | 'completed';
}

export const ToolApprovalCard: React.FC<ToolApprovalCardProps> = ({
  toolName,
  args,
  onApprove,
  onReject,
  status = 'pending',
}) => {
  const isReaTool = toolName.startsWith('rea_');

  return (
    <div className="my-2 p-3 rounded-lg border border-border bg-surface-elevated text-xs font-mono">
      <div className="flex items-center gap-2 mb-2 font-medium text-zinc-300">
        {isReaTool ? <Shield size={14} className="text-accent" /> : <Terminal size={14} className="text-primary" />}
        <span>Tool Request: {toolName}</span>
      </div>

      <pre className="p-2 mb-3 bg-background rounded text-[11px] text-zinc-400 overflow-x-auto max-h-32">
        {JSON.stringify(args, null, 2)}
      </pre>

      {status === 'pending' ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onApprove}
            className="touch-target flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded bg-accent/20 text-accent border border-accent/30 hover:bg-accent/30 font-sans text-xs transition-colors"
          >
            <Check size={14} /> Approve
          </button>
          <button
            type="button"
            onClick={onReject}
            className="touch-target flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 font-sans text-xs transition-colors"
          >
            <X size={14} /> Reject
          </button>
        </div>
      ) : (
        <div className="text-[11px] text-zinc-500">
          Status: <span className="text-zinc-300 uppercase">{status}</span>
        </div>
      )}
    </div>
  );
};
