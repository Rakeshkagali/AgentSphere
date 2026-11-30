import React from 'react';
import {
  Activity,
  Users,
  FileCheck2,
  ThumbsUp,
  Clock,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { AgentNode } from '../../types/agent';
import { Card } from './Card';
import {
  getTrustScoreColor,
  getTrustTierBadge,
} from '../../utils/formatters';
import { trustScoreEngine } from '../../services/trustScoreEngine';
import { cn } from '../../utils/cn';

interface TrustScoreCardProps {
  agent: AgentNode;
  onEndorse: (agentId: string) => void;
  onInspect: (agentId: string) => void;
}

export const TrustScoreCard: React.FC<TrustScoreCardProps> = ({
  agent,
  onEndorse,
  onInspect,
}) => {
  const tier = getTrustTierBadge(agent.trust.tier);
  const scoreColor = getTrustScoreColor(agent.trust.overallScore);

  const breakdown =
    agent.trust.formulaBreakdown ||
    trustScoreEngine.calculateTrustScore({
      successRatePct: agent.telemetry.successRatePct,
      avgLatencyMs: agent.telemetry.avgLatencyMs,
      uptimePct: agent.telemetry.uptimePct,
      validationScore: agent.trust.validationScore,
    }).breakdown;

  // Automated 40 / 20 / 20 / 20 Formula Pillars (FEATURE 6)
  const formulaPillars = [
    {
      label: 'Success Rate (40% Weight)',
      rawLabel: `${agent.telemetry.successRatePct}% (${breakdown.successRateComponent.toFixed(
        1
      )}/40 pts)`,
      score: breakdown.rawSuccessScore,
      icon: CheckCircle2,
      barColor: 'bg-emerald-400',
    },
    {
      label: 'Response Latency (20% Weight)',
      rawLabel: `${agent.telemetry.avgLatencyMs}ms (${breakdown.latencyComponent.toFixed(
        1
      )}/20 pts)`,
      score: breakdown.rawLatencyScore,
      icon: Clock,
      barColor: 'bg-cyan-400',
    },
    {
      label: 'Node Uptime (20% Weight)',
      rawLabel: `${agent.telemetry.uptimePct}% (${breakdown.uptimeComponent.toFixed(
        1
      )}/20 pts)`,
      score: breakdown.rawUptimeScore,
      icon: Activity,
      barColor: 'bg-indigo-400',
    },
    {
      label: 'Manifest Validation (20% Weight)',
      rawLabel: `${agent.trust.validationScore}% (${breakdown.validationComponent.toFixed(
        1
      )}/20 pts)`,
      score: breakdown.rawValidationScore,
      icon: FileCheck2,
      barColor: 'bg-violet-400',
    },
  ];

  return (
    <Card hoverGlow className="flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={cn(
                'w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center text-white font-bold text-sm shrink-0',
                agent.avatarGradient
              )}
            >
              {agent.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-white truncate">
                {agent.name}
              </h3>
              <p className="text-xs text-slate-400 font-mono truncate">
                {agent.domain}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="flex items-baseline justify-end gap-1">
              <span className={cn('text-2xl font-extrabold font-mono', scoreColor)}>
                {agent.trust.overallScore}
              </span>
              <span className="text-xs text-slate-500">/100</span>
            </div>
            <span
              className={cn(
                'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border mt-1',
                tier.colorClass
              )}
            >
              <span className={cn('w-1.5 h-1.5 rounded-full', tier.dotClass)} />
              {tier.label}
            </span>
          </div>
        </div>

        {/* 4 Automated Formula Progress Bars */}
        <div className="mt-5 space-y-3">
          {formulaPillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.label}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <Icon className="w-3.5 h-3.5 text-slate-400" />
                    {pillar.label}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-slate-200">
                    {pillar.rawLabel}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      pillar.barColor
                    )}
                    style={{ width: `${pillar.score}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Attestation Metadata */}
        <div className="mt-4 p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between text-xs">
          <div>
            <span className="text-slate-400">Validation: </span>
            <span className="font-mono text-emerald-300">
              {agent.trust.validationStatus === 'valid'
                ? '✅ Valid'
                : '⚠️ Warnings'}
            </span>
          </div>
          <span className="text-slate-400">
            Updated <strong className="text-slate-200">{agent.trust.lastAuditedAt}</strong>
          </span>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-slate-300">
          <Users className="w-4 h-4 text-cyan-400" />
          <span>
            <strong className="text-white">{agent.trust.peerEndorsements}</strong>{' '}
            Endorsements
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onInspect(agent.id)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800/70 hover:bg-slate-800 border border-slate-700/70 transition-colors"
          >
            Manifest
          </button>
          <button
            type="button"
            onClick={() => onEndorse(agent.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <ThumbsUp className="w-3 h-3" />
            Live Probe
          </button>
        </div>
      </div>
    </Card>
  );
};
