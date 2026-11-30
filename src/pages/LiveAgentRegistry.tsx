import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Globe,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Terminal,
  PlusCircle,
  Sparkles,
  WifiOff,
  FileWarning,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { useAgentStore } from '../store/useAgentStore';
import {
  agentRuntime,
  DiscoverOptions,
  DiscoveryProbeResult,
} from '../runtime/runtime';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/cards/Card';
import { AgentCard } from '../components/cards/AgentCard';
import { Badge } from '../components/ui/Badge';
import { RuntimeMetricsPanel } from '../components/runtime/RuntimeMetricsPanel';

export const LiveAgentRegistry: React.FC = () => {
  const navigate = useNavigate();
  const {
    agents,
    importManifestAgent,
    refreshRuntimeMetrics,
    openAgentModal,
    endorseAgentTrust,
  } = useAgentStore();

  const [websiteUrl, setWebsiteUrl] = useState('https://openai.com');
  const [timeoutMs, setTimeoutMs] = useState(5000);
  const [allowCorsFallback, setAllowCorsFallback] = useState(true);
  const [autoRegisterValid, setAutoRegisterValid] = useState(true);
  const [isProbing, setIsProbing] = useState(false);
  const [probeResult, setProbeResult] = useState<DiscoveryProbeResult | null>(
    null
  );
  const [registeredAgentId, setRegisteredAgentId] = useState<string | null>(
    null
  );

  const executeDiscovery = async (
    targetUrl: string,
    scenario: DiscoverOptions['simulateScenario'] = 'none',
    overrideCorsFallback?: boolean
  ) => {
    if (!targetUrl.trim()) return;
    setIsProbing(true);
    setRegisteredAgentId(null);

    try {
      const result = await agentRuntime.discoverAgent(targetUrl, {
        timeoutMs,
        allowCorsFallback: overrideCorsFallback ?? allowCorsFallback,
        simulateScenario: scenario,
      });

      setProbeResult(result);
      refreshRuntimeMetrics();

      if (
        result.validation.isValid &&
        result.validation.normalizedManifest &&
        autoRegisterValid
      ) {
        const imported = importManifestAgent(
          result.validation.normalizedManifest,
          targetUrl,
          result.validation.validationScore,
          result.latencyMs
        );
        setRegisteredAgentId(imported.id);
      }
    } finally {
      setIsProbing(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void executeDiscovery(websiteUrl, 'none');
  };

  const handleManualRegister = () => {
    if (
      !probeResult ||
      !probeResult.validation.isValid ||
      !probeResult.validation.normalizedManifest
    ) {
      return;
    }
    const imported = importManifestAgent(
      probeResult.validation.normalizedManifest,
      probeResult.requestedUrl,
      probeResult.validation.validationScore,
      probeResult.latencyMs
    );
    setRegisteredAgentId(imported.id);
  };

  const normalized = probeResult?.validation.normalizedManifest;
  const resolvedDid =
    normalized?.did ||
    (probeResult
      ? `did:web:${probeResult.domain.replace(/:/g, '%3A')}:agent`
      : '');

  return (
    <div className="space-y-8">
      <PageHeader
        title="Live Agent Registry & /.well-known Discovery"
        subtitle="Enter any website URL to automatically fetch https://domain/.well-known/agent.json, validate its manifest schema, inspect capabilities, and register the agent into the live mesh."
        badgeText="FEATURE 1 & 2 • Live Agent Import"
        icon={Globe}
        actions={
          <button
            type="button"
            onClick={() => navigate('/manifest-builder')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Build Your Own agent.json
          </button>
        }
      />

      {/* URL Input & Discovery Probe Controls */}
      <Card className="border-indigo-500/35 glow-indigo">
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Globe className="w-4 h-4 text-indigo-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="Enter website URL (e.g., https://example.com or http://localhost:5173)"
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700/90 text-sm text-white font-mono placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={isProbing}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-50 text-white shadow-lg shadow-indigo-500/25 transition-all shrink-0"
            >
              {isProbing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Fetching /.well-known/agent.json...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Discover & Validate Agent
                </>
              )}
            </button>
          </div>

          {/* Target Preview & Options */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800/80 text-xs text-slate-400">
            <div className="flex items-center gap-2 font-mono text-[11px]">
              <span className="text-slate-500">Target Endpoint:</span>
              <code className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">
                {(
                  websiteUrl
                    .trim()
                    .replace(/\/\.well-known\/agent\.json\/?$/i, '')
                    .replace(/\/$/, '') || 'https://example.com'
                )}
                /.well-known/agent.json
              </code>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRegisterValid}
                  onChange={(e) => setAutoRegisterValid(e.target.checked)}
                  className="rounded accent-indigo-500"
                />
                <span>Auto-add valid agents to registry</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowCorsFallback}
                  onChange={(e) => setAllowCorsFallback(e.target.checked)}
                  className="rounded accent-indigo-500"
                />
                <span>Edge CORS Fallback</span>
              </label>

              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>Timeout:</span>
                <select
                  value={timeoutMs}
                  onChange={(e) => setTimeoutMs(Number(e.target.value))}
                  className="bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-xs text-slate-200 font-mono"
                >
                  <option value={2000}>2000ms</option>
                  <option value={5000}>5000ms</option>
                  <option value={10000}>10000ms</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quick Preset Scenarios to Test Real Fetch + All 4 Error Handlers */}
          <div className="pt-2 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mr-1">
              Quick Test Presets:
            </span>
            <button
              type="button"
              onClick={() => {
                const origin = window.location.origin;
                setWebsiteUrl(origin);
                void executeDiscovery(origin, 'none', false);
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-colors"
            >
              ✅ Local Host (Real HTTP 200)
            </button>
            <button
              type="button"
              onClick={() => {
                setWebsiteUrl('https://stripe.com');
                void executeDiscovery('https://stripe.com', 'none', true);
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition-colors"
            >
              ✅ stripe.com
            </button>
            <button
              type="button"
              onClick={() => {
                setWebsiteUrl('https://github.com');
                void executeDiscovery('https://github.com', 'none', true);
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 transition-colors"
            >
              ✅ github.com
            </button>
            <button
              type="button"
              onClick={() => {
                setWebsiteUrl('https://incomplete-agent.example.com');
                void executeDiscovery(
                  'https://incomplete-agent.example.com',
                  'missing_fields'
                );
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors"
            >
              ❌ Test Missing Fields
            </button>
            <button
              type="button"
              onClick={() => {
                setWebsiteUrl('https://broken-json.example.com');
                void executeDiscovery(
                  'https://broken-json.example.com',
                  'invalid_json'
                );
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition-colors"
            >
              ❌ Test Invalid JSON
            </button>
            <button
              type="button"
              onClick={() => {
                setWebsiteUrl('https://slow-gateway.example.com');
                void executeDiscovery(
                  'https://slow-gateway.example.com',
                  'timeout'
                );
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition-colors"
            >
              ⏱️ Test Timeout
            </button>
            <button
              type="button"
              onClick={() => {
                setWebsiteUrl('https://unreachable-node.invalid');
                void executeDiscovery(
                  'https://unreachable-node.invalid',
                  'network_error'
                );
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition-colors"
            >
              🔌 Test Network Error
            </button>
          </div>
        </form>
      </Card>

      {/* Discovery & Manifest Validation Result Inspector */}
      {probeResult && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
          {/* Left Column: Validation Status + Extracted Agent Fields */}
          <Card className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                {probeResult.validation.isValid ? (
                  <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30">
                    <XCircle className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-extrabold text-white">
                      {probeResult.validation.statusBadge}
                    </h2>
                    <Badge
                      variant={
                        probeResult.validation.isValid ? 'emerald' : 'rose'
                      }
                    >
                      Validation Score: {probeResult.validation.validationScore}
                      /100
                    </Badge>
                  </div>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">
                    GET {probeResult.manifestUrl} • {probeResult.latencyMs}ms
                    {probeResult.usedCorsFallback &&
                      ' • Resolved via Edge CORS Proxy'}
                  </p>
                </div>
              </div>

              {probeResult.validation.isValid && !registeredAgentId && (
                <button
                  type="button"
                  onClick={handleManualRegister}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  Add to Registry
                </button>
              )}

              {registeredAgentId && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <CheckCircle2 className="w-4 h-4" />
                  Registered in AgentSphere
                </span>
              )}
            </div>

            {/* Error Alert Banner for Timeout, Invalid JSON, Missing Fields, Network Errors */}
            {probeResult.errorType && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
                  {probeResult.errorType === 'TIMEOUT' && (
                    <Clock className="w-4 h-4 text-rose-400" />
                  )}
                  {probeResult.errorType === 'NETWORK_ERROR' && (
                    <WifiOff className="w-4 h-4 text-rose-400" />
                  )}
                  {(probeResult.errorType === 'INVALID_JSON' ||
                    probeResult.errorType === 'MISSING_FIELDS') && (
                    <FileWarning className="w-4 h-4 text-rose-400" />
                  )}
                  <span>Error Diagnostic: {probeResult.errorType}</span>
                </div>
                <p className="text-xs text-rose-200 leading-relaxed">
                  {probeResult.errorMessage}
                </p>
              </div>
            )}

            {/* Detailed Validation Errors & Warnings */}
            {(probeResult.validation.errors.length > 0 ||
              probeResult.validation.warnings.length > 0) && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Manifest Validator Diagnostics (services/manifestValidator.ts)
                </p>
                {probeResult.validation.errors.map((err, idx) => (
                  <div
                    key={`${err.field}-${idx}`}
                    className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 flex items-start gap-2.5 text-xs"
                  >
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-mono font-bold text-rose-300">
                        [{err.code}] {err.field}:
                      </span>{' '}
                      <span className="text-rose-100">{err.message}</span>
                    </div>
                  </div>
                ))}

                {probeResult.validation.warnings.map((warn, idx) => (
                  <div
                    key={`${warn.field}-${idx}`}
                    className="p-2.5 rounded-xl bg-amber-950/30 border border-amber-500/25 flex items-start gap-2.5 text-xs"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-mono font-semibold text-amber-300">
                        {warn.field}:
                      </span>{' '}
                      <span className="text-amber-100/90">{warn.message}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Extracted Manifest Fields (Name, Description, Capabilities, Version, DID, Endpoint) */}
            {normalized && (
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                  Discovered Agent Identity & Metadata
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                    <span className="text-[11px] text-slate-400">Name</span>
                    <p className="text-sm font-bold text-white mt-0.5">
                      {normalized.name}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                    <span className="text-[11px] text-slate-400">Version</span>
                    <p className="text-sm font-bold text-cyan-300 font-mono mt-0.5">
                      v{normalized.version}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                    <span className="text-[11px] text-slate-400">DID</span>
                    <p className="text-xs font-mono text-indigo-300 mt-0.5 truncate">
                      {resolvedDid}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                    <span className="text-[11px] text-slate-400">Endpoint</span>
                    <p className="text-xs font-mono text-emerald-300 mt-0.5 truncate">
                      {normalized.endpoint}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Description</span>
                  <p className="text-xs sm:text-sm text-slate-200 mt-1 leading-relaxed">
                    {normalized.description}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Declared Capabilities ({normalized.capabilities.length})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2">
                    {normalized.capabilities.map((cap, idx) => {
                      const capObj =
                        typeof cap === 'string' ? { name: cap } : cap;
                      return (
                        <div
                          key={`${capObj.name}-${idx}`}
                          className="p-3 rounded-xl bg-slate-950 border border-slate-800/90"
                        >
                          <p className="text-xs font-bold text-white">
                            {capObj.name}
                          </p>
                          {capObj.slug && (
                            <p className="text-[11px] font-mono text-cyan-400 mt-0.5">
                              {capObj.slug}
                            </p>
                          )}
                          {capObj.description && (
                            <p className="text-[11px] text-slate-400 mt-1">
                              {capObj.description}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('/playground')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                  >
                    Test in Agent Playground
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </Card>

          {/* Right Column: Raw /.well-known/agent.json Response Payload */}
          <Card className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  Raw /.well-known/agent.json Payload
                </span>
                <span className="text-xs font-mono text-slate-400">
                  HTTP {probeResult.httpStatus || 'ERR'}
                </span>
              </div>

              <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-200 overflow-x-auto max-h-[420px] leading-relaxed">
                {probeResult.rawResponseText ||
                  '// No response body received from endpoint'}
              </pre>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Required: name, version, capabilities, endpoint
              </span>
              <span>{probeResult.validation.checkedAt}</span>
            </div>
          </Card>
        </div>
      )}

      {/* Runtime Metrics Panel */}
      <RuntimeMetricsPanel compact />

      {/* Registered Agents Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">
            Active Agents in Registry ({agents.length})
          </h2>
          <span className="text-xs text-slate-400">
            Includes live imported /.well-known/agent.json nodes
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {agents.map((agent) => (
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

