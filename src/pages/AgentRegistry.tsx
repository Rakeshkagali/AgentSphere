import React, { useState } from 'react';
import {
  Database,
  Plus,
  Globe,
  CheckCircle2,
  Code2,
  Sparkles,
  Filter,
} from 'lucide-react';
import { useAgentStore } from '../store/useAgentStore';
import {
  AgentProtocol,
  CapabilityCategory,
  NewAgentRegistrationPayload,
} from '../types/agent';
import { PageHeader } from '../components/layout/PageHeader';
import { AgentCard } from '../components/cards/AgentCard';
import { Card } from '../components/cards/Card';
import { Badge } from '../components/ui/Badge';

const PROTOCOLS: AgentProtocol[] = [
  'A2A-v1.4',
  'MCP-2.0',
  'OpenAgent-RPC',
  'GraphQL-Mesh',
];

const CATEGORIES: CapabilityCategory[] = [
  'Commerce',
  'Knowledge',
  'Security',
  'Orchestration',
  'Compute',
  'Data Synthesis',
];

export const AgentRegistry: React.FC = () => {
  const {
    agents,
    searchQuery,
    selectedProtocol,
    setSelectedProtocol,
    registerNewAgent,
    openAgentModal,
    endorseAgentTrust,
  } = useAgentStore();

  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [recentlyRegistered, setRecentlyRegistered] = useState<string | null>(
    null
  );

  const [formState, setFormState] = useState<NewAgentRegistrationPayload>({
    name: '',
    domain: '',
    provider: '',
    description: '',
    protocol: 'A2A-v1.4',
    primaryCategory: 'Commerce',
    capabilityName: '',
    capabilityDescription: '',
  });

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.domain.trim()) return;

    const created = registerNewAgent({
      ...formState,
      capabilityName:
        formState.capabilityName.trim() || `${formState.name} Core Endpoint`,
      capabilityDescription:
        formState.capabilityDescription.trim() ||
        `Autonomous ${formState.primaryCategory.toLowerCase()} execution endpoint exposed via ${formState.protocol}.`,
    });

    setRecentlyRegistered(created.did);
    setShowRegisterForm(false);
    setFormState({
      name: '',
      domain: '',
      provider: '',
      description: '',
      protocol: 'A2A-v1.4',
      primaryCategory: 'Commerce',
      capabilityName: '',
      capabilityDescription: '',
    });
  };

  const filteredAgents = agents.filter((agent) => {
    const matchesProtocol =
      selectedProtocol === 'All' || agent.protocol === selectedProtocol;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      agent.name.toLowerCase().includes(q) ||
      agent.domain.toLowerCase().includes(q) ||
      agent.did.toLowerCase().includes(q) ||
      agent.provider.toLowerCase().includes(q);
    return matchesProtocol && matchesSearch;
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Sovereign Web Agent Registry"
        subtitle="Publish your website's /.well-known/agent.json manifest, bind a cryptographic did:web identity, and expose structured capabilities to the Open Agentic Web."
        badgeText="DID:WEB Directory"
        icon={Database}
        actions={
          <button
            type="button"
            onClick={() => setShowRegisterForm((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-lg shadow-indigo-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            {showRegisterForm ? 'Close Registration Form' : 'Register Website Agent'}
          </button>
        }
      />

      {/* Notification Banner on Registration */}
      {recentlyRegistered && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="text-xs sm:text-sm text-emerald-200">
              Successfully bound Web Agent DID{' '}
              <code className="font-mono font-bold text-white bg-emerald-950/80 px-2 py-0.5 rounded">
                {recentlyRegistered}
              </code>{' '}
              and connected to SentinelGuard Zero-Trust mesh!
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRecentlyRegistered(null)}
            className="text-xs text-emerald-300 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Interactive Website Agent Registration Form */}
      {showRegisterForm && (
        <Card className="border-indigo-500/40 glow-indigo">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                Register a New Website Agent Node
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Simulates publishing a verified <code className="text-indigo-300">/.well-known/agent.json</code> descriptor on your domain
              </p>
            </div>
            <Badge variant="indigo">W3C DID:WEB Standard</Badge>
          </div>

          <form onSubmit={handleRegisterSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Agent Display Name *
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) =>
                    setFormState({ ...formState, name: e.target.value })
                  }
                  placeholder="e.g., SkyRoute Autonomous Booking"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Website Domain *
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={formState.domain}
                    onChange={(e) =>
                      setFormState({ ...formState, domain: e.target.value })
                    }
                    placeholder="e.g., api.skyroute.travel"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Organization / Publisher
                </label>
                <input
                  type="text"
                  value={formState.provider}
                  onChange={(e) =>
                    setFormState({ ...formState, provider: e.target.value })
                  }
                  placeholder="e.g., SkyRoute Aviation Inc."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Agent Transport Protocol
                </label>
                <select
                  value={formState.protocol}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      protocol: e.target.value as AgentProtocol,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  {PROTOCOLS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Primary Capability Domain
                </label>
                <select
                  value={formState.primaryCategory}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      primaryCategory: e.target.value as CapabilityCategory,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Primary Capability Name
                </label>
                <input
                  type="text"
                  value={formState.capabilityName}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      capabilityName: e.target.value,
                    })
                  }
                  placeholder="e.g., Instant Itinerary Lock"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Agent Description & Value Proposition *
              </label>
              <textarea
                rows={2}
                required
                value={formState.description}
                onChange={(e) =>
                  setFormState({ ...formState, description: e.target.value })
                }
                placeholder="Describe what capabilities your website agent exposes to peer agents..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRegisterForm(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white bg-slate-800/80"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all"
              >
                <Code2 className="w-4 h-4" />
                Generate DID & Publish Agent
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Protocol Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mr-2">
            <Filter className="w-3.5 h-3.5 text-indigo-400" />
            Protocol Filter:
          </span>
          {['All', ...PROTOCOLS].map((proto) => (
            <button
              key={proto}
              type="button"
              onClick={() => setSelectedProtocol(proto)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium border transition-all ${
                selectedProtocol === proto
                  ? 'bg-indigo-600/25 text-white border-indigo-500/50 shadow-sm'
                  : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {proto}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-400 font-mono">
          Showing {filteredAgents.length} of {agents.length} registered web agents
        </span>
      </div>

      {/* Directory Grid */}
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
  );
};

