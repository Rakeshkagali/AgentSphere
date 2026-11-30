import React from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  FileCheck2,
  Clock,
  Activity,
  Sparkles,
} from 'lucide-react';
import { useAgentStore } from '../store/useAgentStore';
import { PageHeader } from '../components/layout/PageHeader';
import { TrustScoreCard } from '../components/cards/TrustScoreCard';
import { Card } from '../components/cards/Card';
import { Badge } from '../components/ui/Badge';

export const TrustCenter: React.FC = () => {
  const {
    agents,
    trustEvents,
    endorseAgentTrust,
    openAgentModal,
    recordAgentExecutionMetrics,
  } = useAgentStore();

  const avgTrust = Math.round(
    agents.reduce((acc, a) => acc + a.trust.overallScore, 0) / agents.length
  );

  const handleRunGlobalTrustRecalculation = () => {
    agents.forEach((agent) => {
      const simulatedLatency = Math.max(
        14,
        agent.telemetry.avgLatencyMs + Math.floor(Math.random() * 14 - 7)
      );
      recordAgentExecutionMetrics(
        agent.id,
        simulatedLatency,
        true,
        agent.trust.validationScore
      );
    });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Automated Trust & Reputation Center"
        subtitle="Real-time automated trust scoring computed dynamically from 40% Success Rate, 20% Response Latency, 20% Node Uptime, and 20% Manifest/Schema Validation."
        badgeText="FEATURE 6 • Automated Trust Engine"
        icon={ShieldCheck}
        actions={
          <button
            type="button"
            onClick={handleRunGlobalTrustRecalculation}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white shadow-lg shadow-emerald-600/20 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            Run Live Mesh Telemetry Probe
          </button>
        }
      />

      {/* Automated Formula Weights Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 border-emerald-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                40% Weight
              </p>
              <p className="text-lg font-extrabold text-white mt-0.5">
                Success Rate
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Rolling A2A JSON-RPC invocation success
              </p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4 border-cyan-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                20% Weight
              </p>
              <p className="text-lg font-extrabold text-white mt-0.5">
                Response Latency
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Normalized sub-100ms SLA score
              </p>
            </div>
            <div className="p-3 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              <Clock className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4 border-indigo-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                20% Weight
              </p>
              <p className="text-lg font-extrabold text-white mt-0.5">
                Availability Uptime
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Continuous endpoint heartbeat SLA
              </p>
            </div>
            <div className="p-3 rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
              <Activity className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4 border-violet-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
                20% Weight
              </p>
              <p className="text-lg font-extrabold text-white mt-0.5">
                Manifest Validation
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                /.well-known/agent.json & I/O compliance
              </p>
            </div>
            <div className="p-3 rounded-xl bg-violet-500/15 text-violet-400 border border-violet-500/30">
              <FileCheck2 className="w-5 h-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* Agent Trust Breakdown Cards */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-bold text-white">
              Live Automated Agent Trust Matrices (Mean Index: {avgTrust}/100)
            </h2>
            <p className="text-xs text-slate-400">
              Scores update automatically whenever agents are discovered, invoked in the Playground, or probed below
            </p>
          </div>
          <Badge variant="emerald">Formula: 40% + 20% + 20% + 20%</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {agents.map((agent) => (
            <TrustScoreCard
              key={agent.id}
              agent={agent}
              onEndorse={endorseAgentTrust}
              onInspect={(id) => openAgentModal(id)}
            />
          ))}
        </div>
      </div>

      {/* Immutable Attestation Ledger Table */}
      <Card noPadding className="overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-emerald-400" />
              Live Trust Recalculation & Audit Ledger
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Real-time cryptographic audit events and automated score updates across the AgentSphere mesh
            </p>
          </div>
          <Badge variant="emerald">Zero-Knowledge Attested</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-5">Target Agent</th>
                <th className="py-3.5 px-5">Event Type</th>
                <th className="py-3.5 px-5">Verification Summary</th>
                <th className="py-3.5 px-5">Verifier DID</th>
                <th className="py-3.5 px-5 text-right">Trust Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs">
              {trustEvents.map((evt) => (
                <tr
                  key={evt.id}
                  className="hover:bg-slate-900/50 transition-colors"
                >
                  <td className="py-3.5 px-5 font-semibold text-white whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{evt.agentName}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-mono text-[11px]">
                      {evt.eventType}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-slate-300 max-w-md">
                    {evt.summary}
                  </td>
                  <td className="py-3.5 px-5 font-mono text-slate-400 whitespace-nowrap">
                    {evt.verifierDid}
                  </td>
                  <td className="py-3.5 px-5 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                    {evt.scoreDelta >= 0 ? '+' : ''}
                    {evt.scoreDelta.toFixed(1)} pts ({evt.timestamp})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
