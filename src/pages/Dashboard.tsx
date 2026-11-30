import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Cpu,
  ShieldCheck,
  Network,
  Zap,
  ArrowRight,
  Radio,
  CheckCircle2,
  Globe,
  Activity,
  Terminal,
} from 'lucide-react';
import { useAgentStore } from '../store/useAgentStore';
import { agentRuntime } from '../runtime/runtime';
import { PageHeader } from '../components/layout/PageHeader';
import { StatCard } from '../components/cards/StatCard';
import { AgentCard } from '../components/cards/AgentCard';
import { Card } from '../components/cards/Card';
import { Badge } from '../components/ui/Badge';
import { RuntimeMetricsPanel } from '../components/runtime/RuntimeMetricsPanel';
import { formatCompactNumber } from '../utils/formatters';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const {
    agents,
    connections,
    trustEvents,
    searchQuery,
    openAgentModal,
    endorseAgentTrust,
  } = useAgentStore();

  const meshHealth = agentRuntime.computeMeshHealth(agents, connections);

  const filteredAgents = agents.filter((agent) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      agent.name.toLowerCase().includes(q) ||
      agent.domain.toLowerCase().includes(q) ||
      agent.did.toLowerCase().includes(q) ||
      agent.primaryCategory.toLowerCase().includes(q) ||
      agent.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Agentic Web Command Center"
        subtitle="Real-time telemetry across /.well-known/agent.json discovery, automated 40/20/20/20 trust scores, and live agent-to-agent RPC invocations."
        badgeText="Open Agentic Web • Mesh Telemetry"
        icon={LayoutDashboard}
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/live-registry')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              Import Live Agent URL
            </button>
            <button
              type="button"
              onClick={() => navigate('/playground')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 transition-all"
            >
              <Terminal className="w-3.5 h-3.5" />
              Agent Playground
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </>
        }
      />

      {/* 4 Key SaaS KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Registered Web Agents"
          value={`${agents.length} Nodes`}
          subtitle={`${meshHealth.onlineCount} active on /.well-known/agent.json`}
          delta="+Live"
          icon={Globe}
          accentColor="indigo"
        />
        <StatCard
          title="24h Capability Invocations"
          value={formatCompactNumber(meshHealth.totalInteractions)}
          subtitle={`Avg ${meshHealth.totalThroughputPerMin} msgs/min across mesh`}
          delta="+18.4%"
          icon={Zap}
          accentColor="cyan"
        />
        <StatCard
          title="Automated Trust Index"
          value={`${meshHealth.avgTrustScore}/100`}
          subtitle="40% Success • 20% Latency • 20% Uptime • 20% Valid"
          delta="Live"
          icon={ShieldCheck}
          accentColor="emerald"
        />
        <StatCard
          title="Mean A2A Roundtrip"
          value={`${meshHealth.avgLatencyMs}ms`}
          subtitle={`${connections.length} persistent peer-to-peer channels`}
          delta="-6ms"
          icon={Network}
          accentColor="amber"
        />
      </div>

      {/* Live Runtime Simulator Metrics Panel */}
      <RuntimeMetricsPanel />

      {/* Middle Split: Live A2A Communication Stream + Trust Attestation Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Agent-to-Agent Channels */}
        <Card className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
                  <h2 className="text-lg font-bold text-white">
                    Live Agent-to-Agent Capability Stream
                  </h2>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Autonomous JSON-RPC & MCP-2.0 exchanges happening across registered domains
                </p>
              </div>
              <Badge variant="cyan" dot dotClassName="bg-cyan-400 animate-ping">
                {connections.length} Active Channels
              </Badge>
            </div>

            <div className="space-y-3">
              {connections.slice(0, 5).map((conn) => {
                const source = agents.find((a) => a.id === conn.sourceAgentId);
                const target = agents.find((a) => a.id === conn.targetAgentId);
                if (!source || !target) return null;

                return (
                  <div
                    key={conn.id}
                    className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <span className="text-indigo-300 font-mono">
                          {source.domain}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                        <span className="text-cyan-300 font-mono">
                          {target.domain}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-mono text-[11px]">
                          {conn.capabilitySlug}
                        </span>
                        <span className="text-[11px] font-mono text-emerald-400">
                          {conn.latencyMs}ms
                        </span>
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400">
                      {conn.lastPayloadSummary}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              All channels encrypted via mutual DID-TLS 1.3
            </span>
            <button
              type="button"
              onClick={() => navigate('/network')}
              className="text-indigo-400 hover:text-indigo-300 font-semibold inline-flex items-center gap-1"
            >
              Open Network Visualizer
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </Card>

        {/* Recent Trust & Security Attestations */}
        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Zero-Trust Ledger Events
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Recent cryptographic identity and automated trust updates
                </p>
              </div>
              <Badge variant="emerald">Verified</Badge>
            </div>

            <div className="space-y-3">
              {trustEvents.slice(0, 5).map((evt) => (
                <div
                  key={evt.id}
                  className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-slate-200">
                        {evt.agentName}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                        {evt.summary}
                      </p>
                      <p className="text-[10px] font-mono text-slate-500 mt-1">
                        {evt.timestamp} • Verifier: {evt.verifierDid}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 shrink-0">
                    {evt.scoreDelta >= 0 ? '+' : ''}
                    {evt.scoreDelta}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-400">Consensus Root: SentinelGuard</span>
            <button
              type="button"
              onClick={() => navigate('/trust')}
              className="text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1"
            >
              View Trust Center
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </Card>
      </div>

      {/* Registered Sovereign Web Agents Section */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-400" />
              Active Sovereign Web Agents ({filteredAgents.length})
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Click &ldquo;Manifest&rdquo; on any card to inspect its live{' '}
              <code className="text-indigo-300">/.well-known/agent.json</code> specification
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/live-registry')}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1"
          >
            Import Agent via Website URL
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredAgents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              onInspect={(id) => openAgentModal(id)}
              onEndorse={(id) => endorseAgentTrust(id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
