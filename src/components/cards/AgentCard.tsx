import React from 'react';
import {
  ShieldCheck,
  Globe,
  Cpu,
  Activity,
  ExternalLink,
  Terminal,
  Zap,
} from 'lucide-react';
import { AgentNode } from '../../types/agent';
import { Card } from './Card';
import {
  formatCompactNumber,
  getStatusMeta,
  getTrustScoreColor,
  getTrustTierBadge,
  truncateDid,
} from '../../utils/formatters';
import { cn } from '../../utils/cn';

interface AgentCardProps {
  agent: AgentNode;
  onInspect?: (agentId: string) => void;
  onEndorse?: (agentId: string) => void;
  compact?: boolean;
}

export const AgentCard: React.FC<AgentCardProps> = ({
  agent,
  onInspect,
  onEndorse,
  compact = false,
}) => {
  const statusMeta = getStatusMeta(agent.status);
  const tierBadge = getTrustTierBadge(agent.trust.tier);
  const scoreColor = getTrustScoreColor(agent.trust.overallScore);

  return (
    <Card hoverGlow className="flex flex-col justify-between h-full">
      <div>
        {/* Top Row: Identity + Status */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={cn(
                'w-11 h-11 rounded-xl bg-gradient-to-br flex items-center justify-center text-white font-bold text-base shadow-md shrink-0',
                agent.avatarGradient
              )}
            >
              {agent.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-white truncate">
                  {agent.name}
                </h3>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                <span className="inline-flex items-center gap-1 text-indigo-300 font-medium truncate">
                  <Globe className="w-3 h-3 shrink-0" />
                  {agent.domain}
                </span>
                <span>•</span>
                <span className="font-mono text-[11px] text-slate-500">
                  v{agent.version}
                </span>
              </div>
            </div>
          </div>

          <span
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border shrink-0',
              statusMeta.badgeClass
            )}
          >
            <span className={cn('w-1.5 h-1.5 rounded-full', statusMeta.dotClass)} />
            {statusMeta.label}
          </span>
        </div>

        {/* DID Pill */}
        <div className="mt-3.5 flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800/90 font-mono text-[11px] text-slate-400">
          <span className="truncate" title={agent.did}>
            {truncateDid(agent.did, 38)}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 text-[10px] shrink-0">
            {agent.protocol}
          </span>
        </div>

        {/* Description */}
        <p className="mt-3 text-sm text-slate-300/90 leading-relaxed line-clamp-2">
          {agent.description}
        </p>

        {/* Capabilities Preview */}
        {!compact && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-medium uppercase tracking-wider text-[11px]">
                Exposed Capabilities ({agent.capabilities.length})
              </span>
              <span className="text-indigo-400 font-medium">
                {agent.primaryCategory}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {agent.capabilities.map((cap) => (
                <span
                  key={cap.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/70 border border-slate-700/70 text-xs text-slate-200 font-mono"
                >
                  <Zap className="w-3 h-3 text-cyan-400 shrink-0" />
                  {cap.slug}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Metrics & Actions */}
      <div className="mt-5 pt-4 border-t border-slate-800/80">
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800/60">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Trust Score
            </div>
            <p className={cn('mt-0.5 text-sm font-bold', scoreColor)}>
              {agent.trust.overallScore}/100
            </p>
          </div>

          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800/60">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              Avg Latency
            </div>
            <p className="mt-0.5 text-sm font-bold text-slate-100">
              {agent.telemetry.avgLatencyMs}ms
            </p>
          </div>

          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800/60">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
              A2A Calls
            </div>
            <p className="mt-0.5 text-sm font-bold text-slate-100">
              {formatCompactNumber(agent.telemetry.totalInteractions)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border',
              tierBadge.colorClass
            )}
          >
            <span className={cn('w-1.5 h-1.5 rounded-full', tierBadge.dotClass)} />
            {tierBadge.label}
          </span>

          <div className="flex items-center gap-2">
            {onEndorse && (
              <button
                type="button"
                onClick={() => onEndorse(agent.id)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/25 transition-colors"
              >
                + Endorse ({agent.trust.peerEndorsements})
              </button>
            )}
            {onInspect && (
              <button
                type="button"
                onClick={() => onInspect(agent.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-200 border border-indigo-500/30 transition-colors"
              >
                <Terminal className="w-3.5 h-3.5" />
                Manifest
                <ExternalLink className="w-3 h-3 opacity-75" />
              </button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};

