import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileJson,
  Copy,
  Download,
  Check,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Sparkles,
  Globe,
} from 'lucide-react';
import { useAgentStore } from '../store/useAgentStore';
import { manifestValidator } from '../services/manifestValidator';
import { AgentProtocol, CapabilityCategory } from '../types/agent';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/cards/Card';
import { Badge } from '../components/ui/Badge';
import { JsonCodeEditor } from '../components/ui/JsonCodeEditor';

interface CapabilityDraft {
  id: string;
  name: string;
  slug: string;
  category: CapabilityCategory;
  description: string;
}

export const ManifestBuilder: React.FC = () => {
  const navigate = useNavigate();
  const { importManifestAgent } = useAgentStore();

  const [agentName, setAgentName] = useState('NovaCommerce Checkout Agent');
  const [version, setVersion] = useState('1.0.0');
  const [description, setDescription] = useState(
    'Autonomous checkout negotiation, instant loyalty redemption, and cryptographic receipt generation.'
  );
  const [endpoint, setEndpoint] = useState(
    'https://agent.novacommerce.io/v1/a2a'
  );
  const [did, setDid] = useState('did:web:agent.novacommerce.io:checkout');
  const [protocol, setProtocol] = useState<AgentProtocol>('A2A-v1.4');

  const [capabilities, setCapabilities] = useState<CapabilityDraft[]>([
    {
      id: 'cap-1',
      name: 'Instant Cart Settlement',
      slug: 'commerce.instant_settlement',
      category: 'Commerce',
      description: 'Validates SKU availability and executes atomic cart settlement.',
    },
    {
      id: 'cap-2',
      name: 'Dynamic Quote Negotiation',
      slug: 'commerce.quote_negotiation',
      category: 'Commerce',
      description: 'Computes volume discount tiers for autonomous B2B buyer agents.',
    },
  ]);

  const [newCapName, setNewCapName] = useState('');
  const [newCapCategory, setNewCapCategory] =
    useState<CapabilityCategory>('Commerce');
  const [newCapDesc, setNewCapDesc] = useState('');

  const [copied, setCopied] = useState(false);
  const [registeredNotice, setRegisteredNotice] = useState(false);

  const generatedManifestObject = useMemo(() => {
    return {
      name: agentName,
      version,
      description,
      did: did.trim() || undefined,
      capabilities: capabilities.map((c) => ({
        name: c.name,
        slug: c.slug,
        category: c.category,
        description: c.description,
      })),
      endpoint,
      protocol,
    };
  }, [agentName, version, description, did, capabilities, endpoint, protocol]);

  const manifestJsonString = useMemo(
    () => JSON.stringify(generatedManifestObject, null, 2),
    [generatedManifestObject]
  );

  const validation = useMemo(
    () => manifestValidator.validateManifest(generatedManifestObject),
    [generatedManifestObject]
  );

  const handleAddCapability = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCapName.trim()) return;
    const slug = `${newCapCategory.toLowerCase().replace(/\s+/g, '_')}.${newCapName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')}`;

    setCapabilities((prev) => [
      ...prev,
      {
        id: `cap-${Date.now()}`,
        name: newCapName.trim(),
        slug,
        category: newCapCategory,
        description:
          newCapDesc.trim() ||
          `Executes ${newCapName.trim()} via ${endpoint || 'agent endpoint'}.`,
      },
    ]);
    setNewCapName('');
    setNewCapDesc('');
  };

  const handleRemoveCapability = (id: string) => {
    setCapabilities((prev) => prev.filter((c) => c.id !== id));
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(manifestJsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([manifestJsonString], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agent.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePublishToRegistry = () => {
    if (!validation.isValid || !validation.normalizedManifest) return;
    importManifestAgent(
      validation.normalizedManifest,
      endpoint || 'https://novacommerce.io',
      validation.validationScore,
      28
    );
    setRegisteredNotice(true);
    setTimeout(() => setRegisteredNotice(false), 3000);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Public Agent Manifest Builder"
        subtitle="Design, validate, copy, and download a standard /.well-known/agent.json descriptor to make any website discoverable on the Open Agentic Web."
        badgeText="FEATURE 4 • /.well-known/agent.json Generator"
        icon={FileJson}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  Copied agent.json!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy JSON
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-lg shadow-indigo-500/20 transition-all"
            >
              <Download className="w-4 h-4" />
              Download agent.json
            </button>
          </div>
        }
      />

      {registeredNotice && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs sm:text-sm text-emerald-200">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            Manifest registered into AgentSphere! You can now invoke it in the
            Agent Playground.
          </span>
          <button
            type="button"
            onClick={() => navigate('/playground')}
            className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-200 font-semibold hover:bg-emerald-500/30"
          >
            Open Playground →
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Manifest Form Builder */}
        <Card className="lg:col-span-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="text-base font-bold text-white">
              1. Configure Agent Metadata
            </h2>
            <Badge variant={validation.isValid ? 'emerald' : 'rose'}>
              {validation.statusBadge}
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Agent Name *
              </label>
              <input
                type="text"
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                placeholder="e.g., Acme Autonomous Support Agent"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Version *
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="1.0.0"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what your agent does and how other agents should interact with it..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Invocation Endpoint URL *
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={endpoint}
                  onChange={(e) => setEndpoint(e.target.value)}
                  placeholder="https://api.yourdomain.com/a2a"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-cyan-300 font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                W3C DID Identifier
              </label>
              <input
                type="text"
                value={did}
                onChange={(e) => setDid(e.target.value)}
                placeholder="did:web:yourdomain.com:agent"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-indigo-300 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Transport Protocol
              </label>
              <select
                value={protocol}
                onChange={(e) => setProtocol(e.target.value as AgentProtocol)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
              >
                <option value="A2A-v1.4">A2A-v1.4</option>
                <option value="MCP-2.0">MCP-2.0</option>
                <option value="OpenAgent-RPC">OpenAgent-RPC</option>
                <option value="GraphQL-Mesh">GraphQL-Mesh</option>
              </select>
            </div>
          </div>

          {/* Capabilities List Manager */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                2. Capabilities ({capabilities.length}) *
              </label>
              <span className="text-[11px] font-mono text-slate-400">
                Protocol: {protocol}
              </span>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {capabilities.map((cap) => (
                <div
                  key={cap.id}
                  className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">
                        {cap.name}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
                        {cap.category}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-cyan-400 mt-0.5">
                      {cap.slug}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveCapability(cap.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Remove capability"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add New Capability Mini Form */}
            <form
              onSubmit={handleAddCapability}
              className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800/90 space-y-3"
            >
              <p className="text-xs font-semibold text-slate-300">
                Add Capability to Manifest
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={newCapName}
                  onChange={(e) => setNewCapName(e.target.value)}
                  placeholder="Capability name..."
                  className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                />
                <select
                  value={newCapCategory}
                  onChange={(e) =>
                    setNewCapCategory(e.target.value as CapabilityCategory)
                  }
                  className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                >
                  <option value="Commerce">Commerce</option>
                  <option value="Knowledge">Knowledge</option>
                  <option value="Security">Security</option>
                  <option value="Orchestration">Orchestration</option>
                  <option value="Compute">Compute</option>
                  <option value="Data Synthesis">Data Synthesis</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newCapDesc}
                  onChange={(e) => setNewCapDesc(e.target.value)}
                  placeholder="Optional capability description..."
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            </form>
          </div>
        </Card>

        {/* Right Column: Live agent.json Preview + Validation Check */}
        <Card className="lg:col-span-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h2 className="text-base font-bold text-white">
                  Live /.well-known/agent.json Preview
                </h2>
                <p className="text-xs text-slate-400">
                  Host this file at{' '}
                  <code className="text-indigo-300">
                    https://yourdomain.com/.well-known/agent.json
                  </code>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-200 border border-indigo-500/30"
                >
                  Download
                </button>
              </div>
            </div>

            <JsonCodeEditor
              label="agent.json"
              value={manifestJsonString}
              readOnly
              height="340px"
            />

            {/* Live Validator Feedback */}
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  {validation.isValid ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  )}
                  {validation.statusBadge}
                </span>
                <span className="text-xs font-mono text-emerald-400">
                  Validation Score: {validation.validationScore}/100
                </span>
              </div>

              {validation.errors.length > 0 ? (
                <ul className="space-y-1 text-xs text-rose-300">
                  {validation.errors.map((err, i) => (
                    <li key={i}>
                      • <strong>{err.field}:</strong> {err.message}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400">
                  All required fields (<code>name</code>, <code>version</code>,{' '}
                  <code>capabilities</code>, <code>endpoint</code>) are present
                  and valid.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={!validation.isValid}
            onClick={handlePublishToRegistry}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 text-white shadow-lg transition-all"
          >
            <Sparkles className="w-4 h-4" />
            Register Generated Manifest into AgentSphere
          </button>
        </Card>
      </div>
    </div>
  );
};
