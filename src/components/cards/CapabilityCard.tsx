import React, { useState } from 'react';
import {
  Code2,
  CheckCircle2,
  Clock,
  Coins,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { AgentCapability, AgentNode } from '../../types/agent';
import { Card } from './Card';
import { Badge } from '../ui/Badge';

interface CapabilityCardProps {
  capability: AgentCapability;
  agent: AgentNode;
  onInvokeHandshake?: (agentId: string, capabilitySlug: string) => void;
}

export const CapabilityCard: React.FC<CapabilityCardProps> = ({
  capability,
  agent,
  onInvokeHandshake,
}) => {
  const [justInvoked, setJustInvoked] = useState(false);

  const handleInvoke = () => {
    setJustInvoked(true);
    onInvokeHandshake?.(agent.id, capability.slug);
    setTimeout(() => setJustInvoked(false), 1800);
  };

  return (
    <Card hoverGlow className="flex flex-col justify-between h-full">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="cyan">{capability.category}</Badge>
              {capability.verified && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Schema Verified
                </span>
              )}
            </div>
            <h3 className="mt-2 text-base font-semibold text-white">
              {capability.name}
            </h3>
            <p className="font-mono text-xs text-indigo-400 mt-0.5">
              {capability.slug}
            </p>
          </div>

          <div className="text-right shrink-0">
            <span className="inline-flex items-center gap-1 text-xs text-slate-300 bg-slate-800/90 border border-slate-700 px-2 py-1 rounded-md font-mono">
              <Clock className="w-3 h-3 text-cyan-400" />
              {capability.avgLatencyMs}ms
            </span>
          </div>
        </div>

        <p className="mt-3 text-sm text-slate-300/90 leading-relaxed">
          {capability.description}
        </p>

        {/* JSON Schema I/O Contract */}
        <div className="mt-4 space-y-2">
          <div className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800/90">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              <span className="flex items-center gap-1 text-cyan-400 font-semibold">
                <Code2 className="w-3 h-3" /> Input JSON Schema
              </span>
              <span>{agent.protocol}</span>
            </div>
            <pre className="font-mono text-[11px] text-slate-300 overflow-x-auto whitespace-pre-wrap">
              {capability.inputSchema}
            </pre>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800/90">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                <Code2 className="w-3 h-3" /> Output Contract
              </span>
              <span>Deterministic</span>
            </div>
            <pre className="font-mono text-[11px] text-slate-300 overflow-x-auto whitespace-pre-wrap">
              {capability.outputSchema}
            </pre>
          </div>
        </div>
      </div>

      {/* Provider Footer & Test Button */}
      <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-slate-400 truncate">
            Host: <span className="text-slate-200 font-medium">{agent.domain}</span>
          </p>
          <p className="flex items-center gap-1 text-xs text-amber-300/90 mt-0.5 font-mono">
            <Coins className="w-3 h-3" />
            {capability.costPerCall}
          </p>
        </div>

        <button
          type="button"
          onClick={handleInvoke}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-md transition-all shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {justInvoked ? 'Handshake Sent!' : 'Exchange Capability'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </Card>
  );
};

