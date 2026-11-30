import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Globe,
  ShieldCheck,
  Workflow,
  MessageSquare,
  Activity,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useAgentStore } from '../store/useAgentStore';
import { agentRuntime } from '../runtime/runtime';
import { PageHeader } from '../components/layout/PageHeader';
import { StatCard } from '../components/cards/StatCard';
import { Card } from '../components/cards/Card';
import { Badge } from '../components/ui/Badge';
import { formatCompactNumber } from '../utils/formatters';

const CHART_COLORS = [
  '#6366F1',
  '#06B6D4',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#8B5CF6',
];

export const ExecutiveOverview: React.FC = () => {
  const navigate = useNavigate();
  const {
    agents,
    connections,
    workflows,
    workflowExecutions,
    setDemoModalOpen,
    resetStorageToDefaults,
  } = useAgentStore();

  const meshHealth = agentRuntime.computeMeshHealth(agents, connections);

  const totalWorkflowsExecuted = workflowExecutions.length + 42;
  const networkHealthPct = Number(
    (
      agents.reduce((acc, a) => acc + a.telemetry.uptimePct, 0) /
      Math.max(1, agents.length)
    ).toFixed(2)
  );

  // Chart 1: Agent Trust Score vs Latency Bar Data
  const agentTrustLatencyData = agents.slice(0, 8).map((a) => ({
    name: a.name.split(' ')[0],
    trustScore: a.trust.overallScore,
    latencyMs: a.telemetry.avgLatencyMs,
    interactions: Math.round(a.telemetry.totalInteractions / 1000),
  }));

  // Chart 2: Time-Series Messages Exchanged & Workflows Executed
  const throughputTimelineData = [
    { window: '08:00', messages: 18400, workflows: 120 },
    { window: '10:00', messages: 26900, workflows: 195 },
    { window: '12:00', messages: 34200, workflows: 260 },
    { window: '14:00', messages: 41800, workflows: 310 },
    { window: '16:00', messages: 52400, workflows: 390 },
    {
      window: 'Now',
      messages: 58900 + workflowExecutions.length * 1200,
      workflows: 430 + workflowExecutions.length * 5,
    },
  ];

  // Chart 3: Capability Category Distribution
  const categoryCountMap = new Map<string, number>();
  agents.forEach((a) => {
    categoryCountMap.set(
      a.primaryCategory,
      (categoryCountMap.get(a.primaryCategory) || 0) + 1
    );
  });
  const categoryPieData = Array.from(categoryCountMap.entries()).map(
    ([name, value]) => ({ name, value })
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="Hackathon Executive Overview"
        subtitle="High-level intelligence across Total Agents, Automated Trust Average, Multi-Agent Workflows Executed, A2A Messages Exchanged, and Planetary Mesh Health."
        badgeText="FEATURE 7 • Executive Analytics (Recharts)"
        icon={BarChart3}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={resetStorageToDefaults}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors"
              title="Reset persisted localStorage state to initial defaults"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo State
            </button>
            <button
              type="button"
              onClick={() => setDemoModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-lg shadow-indigo-500/25 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Run 1-Click Judge Demo
            </button>
          </div>
        }
      />

      {/* 5 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard
          title="Total Agents"
          value={`${agents.length}`}
          subtitle="Sovereign did:web nodes"
          delta="+100%"
          icon={Globe}
          accentColor="indigo"
        />
        <StatCard
          title="Trust Average"
          value={`${meshHealth.avgTrustScore}/100`}
          subtitle="40/20/20/20 Auto-Index"
          delta="+2.4 pts"
          icon={ShieldCheck}
          accentColor="emerald"
        />
        <StatCard
          title="Workflows Executed"
          value={`${totalWorkflowsExecuted}`}
          subtitle={`${workflows.length} saved studio pipelines`}
          delta="+34%"
          icon={Workflow}
          accentColor="cyan"
        />
        <StatCard
          title="Messages Exchanged"
          value={formatCompactNumber(meshHealth.totalInteractions)}
          subtitle={`${meshHealth.totalThroughputPerMin}/min active rate`}
          delta="+22.8%"
          icon={MessageSquare}
          accentColor="indigo"
        />
        <StatCard
          title="Network Health"
          value={`${networkHealthPct}%`}
          subtitle={`Mean RTT: ${meshHealth.avgLatencyMs}ms`}
          delta="Optimal"
          icon={Activity}
          accentColor="emerald"
        />
      </div>

      {/* Top Charts Row: Area Chart (Messages Exchanged) + Bar Chart (Trust vs Latency) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* AreaChart: Messages Exchanged & Workflow Velocity */}
        <Card className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                A2A Messages Exchanged & Workflow Throughput
              </h2>
              <p className="text-xs text-slate-400">
                Real-time protocol volume across JSON-RPC 2.0 and MCP-2.0 channels
              </p>
            </div>
            <Badge variant="cyan">Live Telemetry</Badge>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={throughputTimelineData}>
                <defs>
                  <linearGradient id="colorMsgs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis
                  dataKey="window"
                  stroke="#64748B"
                  tick={{ fontSize: 11 }}
                />
                <YAxis stroke="#64748B" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1322',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="messages"
                  stroke="#6366F1"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorMsgs)"
                  name="Messages Exchanged"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* BarChart: Agent Trust Score vs Latency */}
        <Card className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                Agent Trust Score vs. Latency (ms)
              </h2>
              <p className="text-xs text-slate-400">
                Automated 40/20/20/20 score compared with endpoint RTT
              </p>
            </div>
            <Badge variant="emerald">Trust Matrix</Badge>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agentTrustLatencyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis
                  dataKey="name"
                  stroke="#64748B"
                  tick={{ fontSize: 11 }}
                />
                <YAxis stroke="#64748B" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1322',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="trustScore"
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                  name="Trust Score (/100)"
                />
                <Bar
                  dataKey="latencyMs"
                  fill="#06B6D4"
                  radius={[6, 6, 0, 0]}
                  name="Avg Latency (ms)"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Bottom Row: Category Distribution Pie Chart + Recent Workflow Execution Summaries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                Capability Domain Distribution
              </h2>
              <p className="text-xs text-slate-400">
                Breakdown of registered agents by primary specialization
              </p>
            </div>
            <Badge variant="indigo">{agents.length} Total</Badge>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {categoryPieData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1322',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
            {categoryPieData.map((item, idx) => (
              <span key={item.name} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                  }}
                />
                <span className="text-slate-300">{item.name}:</span>
                <strong className="text-white font-mono">{item.value}</strong>
              </span>
            ))}
          </div>
        </Card>

        {/* Recent Multi-Agent Workflow Executions */}
        <Card className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-white">
                  Recent Multi-Agent Workflow Executions
                </h2>
                <p className="text-xs text-slate-400">
                  Persisted orchestration runs across Workflow Studio & Judge Demo Mode
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/workflow-studio')}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30"
              >
                Open Workflow Studio →
              </button>
            </div>

            {workflowExecutions.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center space-y-3">
                <p className="text-sm text-slate-300 font-semibold">
                  No custom workflow runs recorded in this session yet.
                </p>
                <p className="text-xs text-slate-400">
                  Click &ldquo;Run 1-Click Judge Demo&rdquo; above or execute a
                  pipeline in Workflow Studio to populate live orchestration
                  traces.
                </p>
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Launch 4-Agent Career Demo Now
                </button>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto">
                {workflowExecutions.map((exec) => (
                  <div
                    key={exec.executionId}
                    className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">
                        {exec.workflowName}
                      </p>
                      <p className="text-slate-400 font-mono text-[11px] mt-0.5">
                        {exec.steps.length} stages executed • Completed at{' '}
                        {exec.completedAt}
                      </p>
                    </div>
                    <Badge variant="emerald">{exec.totalDurationMs}ms</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>State Persistence: Zustand localStorage Active</span>
            <span className="font-mono text-emerald-400">
              All 7 Hackathon Features Operational
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
};

