import React, { useState, useEffect } from 'react';
import {
  Terminal,
  Play,
  Cpu,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
  Globe,
  RefreshCw,
  AlertCircle,
  History,
} from 'lucide-react';
import { useAgentStore } from '../store/useAgentStore';
import { agentRuntime, AgentInvocationResult } from '../runtime/runtime';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/cards/Card';
import { Badge } from '../components/ui/Badge';
import { JsonCodeEditor } from '../components/ui/JsonCodeEditor';
import { RuntimeMetricsPanel } from '../components/runtime/RuntimeMetricsPanel';

export const AgentPlayground: React.FC = () => {
  const {
    agents,
    selectedAgentId,
    selectAgent,
    recordAgentExecutionMetrics,
    playgroundHistory,
    addPlaygroundHistory,
  } = useAgentStore();

  const currentAgent =
    agents.find((a) => a.id === selectedAgentId) || agents[0];

  const [selectedCapabilitySlug, setSelectedCapabilitySlug] = useState<string>(
    currentAgent?.capabilities[0]?.slug || ''
  );

  const selectedCapability =
    currentAgent?.capabilities.find((c) => c.slug === selectedCapabilitySlug) ||
    currentAgent?.capabilities[0];

  const [requestJsonText, setRequestJsonText] = useState<string>(
    selectedCapability?.inputSchema || '{\n  "ping": "agent"\n}'
  );

  const [responseJsonText, setResponseJsonText] = useState<string>(
    JSON.stringify(
      {
        status: 'READY',
        message:
          'Select an agent capability, edit the JSON payload on the left, and click "Send Request" to invoke the agent endpoint.',
      },
      null,
      2
    )
  );

  const [lastInvocation, setLastInvocation] =
    useState<AgentInvocationResult | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [jsonError, setJsonError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentAgent) return;
    const defaultCap = currentAgent.capabilities[0];
    if (defaultCap) {
      setSelectedCapabilitySlug(defaultCap.slug);
      setRequestJsonText(defaultCap.inputSchema);
    }
  }, [currentAgent?.id]);

  const handleCapabilityChange = (slug: string) => {
    setSelectedCapabilitySlug(slug);
    const found = currentAgent?.capabilities.find((c) => c.slug === slug);
    if (found) {
      setRequestJsonText(found.inputSchema);
    }
  };

  const handleSendRequest = async () => {
    if (!currentAgent || !selectedCapability) return;
    setJsonError(null);

    let parsedPayload: Record<string, unknown>;
    try {
      const parsed = JSON.parse(requestJsonText);
      parsedPayload =
        typeof parsed === 'object' && parsed !== null
          ? (parsed as Record<string, unknown>)
          : { value: parsed };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid JSON payload';
      setJsonError(`Cannot send request: ${msg}`);
      return;
    }

    setIsSending(true);
    try {
      const result = await agentRuntime.invokeAgent(
        currentAgent,
        selectedCapability.slug,
        parsedPayload
      );

      const formattedResponse = JSON.stringify(
        result.responseEnvelope,
        null,
        2
      );
      setLastInvocation(result);
      setResponseJsonText(formattedResponse);

      recordAgentExecutionMetrics(
        currentAgent.id,
        result.latencyMs,
        result.success,
        result.responseValidation.validationScore
      );

      addPlaygroundHistory({
        id: result.invocationId,
        timestamp: result.timestamp,
        agentId: currentAgent.id,
        agentName: currentAgent.name,
        capabilitySlug: selectedCapability.slug,
        latencyMs: result.latencyMs,
        httpStatus: result.httpStatus,
        success: result.success,
        requestJson: requestJsonText,
        responseJson: formattedResponse,
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Interactive Agent Playground"
        subtitle="Select any registered web agent, inspect its exposed capability schemas, construct a custom JSON request payload, invoke its live endpoint, and inspect the verified JSON-RPC response."
        badgeText="FEATURE 3 & 4 • Persisted Developer Sandbox"
        icon={Terminal}
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="emerald">
              Live Trust Score: {currentAgent?.trust.overallScore}/100
            </Badge>
            <Badge variant="cyan">{currentAgent?.protocol}</Badge>
          </div>
        }
      />

      {/* Step 1 & 2: Agent Selector + Capability Selector */}
      <Card className="p-5 border-indigo-500/30">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
          <div className="lg:col-span-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              1. Select Target Agent
            </label>
            <select
              value={currentAgent?.id || ''}
              onChange={(e) => selectAgent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white font-medium focus:outline-none focus:border-indigo-500"
            >
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.domain}) — Trust {a.trust.overallScore}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              2. Select Exposed Capability (
              {currentAgent?.capabilities.length || 0})
            </label>
            <select
              value={selectedCapability?.slug || ''}
              onChange={(e) => handleCapabilityChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-cyan-300 font-mono focus:outline-none focus:border-indigo-500"
            >
              {currentAgent?.capabilities.map((cap) => (
                <option key={cap.id} value={cap.slug}>
                  {cap.slug} — {cap.name} (~{cap.avgLatencyMs}ms)
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <button
              type="button"
              onClick={() => void handleSendRequest()}
              disabled={isSending}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-50 text-white shadow-lg shadow-indigo-500/25 transition-all"
            >
              {isSending ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Invoking Endpoint...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Send Request
                </>
              )}
            </button>
          </div>
        </div>

        {currentAgent && selectedCapability && (
          <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-slate-300 font-mono">
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                POST {currentAgent.endpoint}
              </span>
              <span>•</span>
              <span className="font-mono text-indigo-300">
                DID: {currentAgent.did}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-slate-400">
                Expected Output:{' '}
                <code className="text-emerald-300 font-mono">
                  {selectedCapability.outputSchema}
                </code>
              </span>
            </div>
          </div>
        )}
      </Card>

      {jsonError && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-xs text-rose-200">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{jsonError}</span>
        </div>
      )}

      {/* Dual-Pane Request JSON & Response JSON Editors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-indigo-400" />
                Request JSON Payload
              </h3>
              <p className="text-xs text-slate-400">
                Edit parameters before dispatching to{' '}
                <code className="text-indigo-300">
                  {selectedCapability?.slug}
                </code>
              </p>
            </div>
            <Badge variant="indigo">Editable Input</Badge>
          </div>

          <JsonCodeEditor
            label="Request JSON"
            value={requestJsonText}
            onChange={setRequestJsonText}
            height="320px"
          />
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Response JSON Output
              </h3>
              <p className="text-xs text-slate-400">
                {lastInvocation
                  ? `HTTP ${lastInvocation.httpStatus} • ${lastInvocation.latencyMs}ms RTT • Schema Validated`
                  : 'Awaiting capability invocation...'}
              </p>
            </div>

            {lastInvocation ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <Clock className="w-3 h-3" />
                  {lastInvocation.latencyMs}ms
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  <CheckCircle2 className="w-3 h-3" />
                  Valid Response
                </span>
              </div>
            ) : (
              <Badge variant="default">Idle</Badge>
            )}
          </div>

          <JsonCodeEditor
            label="Response JSON"
            value={responseJsonText}
            readOnly
            height="320px"
          />
        </Card>
      </div>

      {lastInvocation && currentAgent && (
        <Card className="p-4 bg-emerald-950/20 border-emerald-500/30 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="text-xs sm:text-sm text-slate-200">
              <strong>Live Trust Automation Updated:</strong>{' '}
              <span className="text-white font-semibold">
                {currentAgent.name}
              </span>{' '}
              recorded{' '}
              <code className="text-cyan-300">{lastInvocation.latencyMs}ms</code>{' '}
              latency &{' '}
              <code className="text-emerald-300">
                {currentAgent.telemetry.successRatePct}%
              </code>{' '}
              success rate → Automated Trust Score is now{' '}
              <strong className="text-emerald-400 font-mono">
                {currentAgent.trust.overallScore}/100
              </strong>
              .
            </div>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Invocation ID: {lastInvocation.invocationId}
          </span>
        </Card>
      )}

      {/* Persisted Playground Invocation History */}
      {playgroundHistory.length > 0 && (
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-400" />
              Persisted Playground Invocation History ({playgroundHistory.length})
            </h3>
            <span className="text-xs text-slate-500">
              Click any entry to reload Request & Response JSON
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {playgroundHistory.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setRequestJsonText(item.requestJson);
                  setResponseJsonText(item.responseJson);
                }}
                className="text-left p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 transition-all"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white truncate">
                    {item.agentName}
                  </span>
                  <span className="font-mono text-emerald-400">
                    {item.latencyMs}ms
                  </span>
                </div>
                <p className="text-[11px] font-mono text-cyan-400 truncate mt-0.5">
                  {item.capabilitySlug}
                </p>
                <p className="text-[10px] text-slate-500 mt-1">
                  {item.timestamp} • HTTP {item.httpStatus}
                </p>
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Runtime Simulator Metrics Panel */}
      <RuntimeMetricsPanel />
    </div>
  );
};
