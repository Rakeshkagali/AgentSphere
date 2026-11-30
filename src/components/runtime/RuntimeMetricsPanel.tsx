import React from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Cpu,
  Radio,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import { useAgentStore } from '../../store/useAgentStore';
import { Card } from '../cards/Card';
import { Badge } from '../ui/Badge';
import { cn } from '../../utils/cn';

interface RuntimeMetricsPanelProps {
  compact?: boolean;
}

export const RuntimeMetricsPanel: React.FC<RuntimeMetricsPanelProps> = ({
  compact = false,
}) => {
  const { runtimeMetrics } = useAgentStore();

  return (
    <Card className="border-indigo-500/25">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              Open Agentic Runtime Telemetry
              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                <Radio className="w-2.5 h-2.5 animate-pulse" />
                runtime.ts Active
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Live metrics from <code className="text-cyan-300">discoverAgent()</code>,{' '}
              <code className="text-cyan-300">invokeAgent()</code>,{' '}
              <code className="text-cyan-300">validateResponse()</code>,{' '}
              <code className="text-cyan-300">handshake()</code>,{' '}
              <code className="text-cyan-300">trackLatency()</code> &{' '}
              <code className="text-cyan-300">trackSuccess()</code>
            </p>
          </div>
        </div>

        <Badge variant="indigo">
          40% Success • 20% Latency • 20% Uptime • 20% Validation
        </Badge>
      </div>

      {/* 4 Runtime Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/90">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Rolling Success</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <p className="mt-1 text-xl font-extrabold text-emerald-400 font-mono">
            {runtimeMetrics.successRatePct}%
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {runtimeMetrics.successfulOps} OK / {runtimeMetrics.failedOps} Fail
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/90">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tracked Latency</span>
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <p className="mt-1 text-xl font-extrabold text-cyan-300 font-mono">
            {runtimeMetrics.avgLatencyMs}ms
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {runtimeMetrics.latencySamplesMs.length} RTT samples
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/90">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>A2A Invocations</span>
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <p className="mt-1 text-xl font-extrabold text-white font-mono">
            {runtimeMetrics.totalInvocations}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {runtimeMetrics.totalHandshakes} DID handshakes
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/90">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Manifest Probes</span>
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <p className="mt-1 text-xl font-extrabold text-amber-300 font-mono">
            {runtimeMetrics.totalDiscoveries}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {runtimeMetrics.validationPassRatePct}% schema valid
          </p>
        </div>
      </div>

      {/* Latency Sparkline Bar Chart & Live Execution Stream */}
      {!compact && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4 pt-4 border-t border-slate-800/80">
          {/* Latency Samples */}
          <div className="lg:col-span-5 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
              <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                Live RTT Latency Telemetry (ms)
              </span>
              <span className="font-mono text-[11px] text-cyan-400">
                Avg {runtimeMetrics.avgLatencyMs}ms
              </span>
            </div>

            <div className="h-24 flex items-end gap-1.5 pt-2 px-1">
              {runtimeMetrics.latencySamplesMs.slice(-14).map((ms, idx) => {
                const heightPct = Math.max(15, Math.min(100, (ms / 160) * 100));
                return (
                  <div
                    key={`${ms}-${idx}`}
                    className="flex-1 flex flex-col items-center gap-1"
                  >
                    <div
                      className={cn(
                        'w-full rounded-t transition-all duration-300',
                        ms < 45
                          ? 'bg-emerald-500/70'
                          : ms < 100
                          ? 'bg-cyan-500/70'
                          : 'bg-amber-500/70'
                      )}
                      style={{ height: `${heightPct}%` }}
                      title={`${ms}ms`}
                    />
                    <span className="text-[9px] font-mono text-slate-500">
                      {ms}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Runtime Call Log */}
          <div className="lg:col-span-7 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                Runtime Execution Trace
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                Latest {Math.min(4, runtimeMetrics.logs.length)} events
              </span>
            </div>

            <div className="space-y-1.5 max-h-28 overflow-y-auto font-mono text-[11px]">
              {runtimeMetrics.logs.slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-slate-900/90 border border-slate-800/80"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={cn(
                        'w-1.5 h-1.5 rounded-full shrink-0',
                        log.success ? 'bg-emerald-400' : 'bg-rose-400'
                      )}
                    />
                    <span className="text-indigo-300 font-semibold shrink-0">
                      {log.operation}()
                    </span>
                    <span className="text-slate-400 truncate">
                      {log.details}
                    </span>
                  </div>
                  <span className="text-slate-500 shrink-0">{log.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

