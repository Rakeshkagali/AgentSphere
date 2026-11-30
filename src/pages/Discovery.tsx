import React, { useState } from 'react';
import {
  Compass,
  SlidersHorizontal,
  Layers,
  Cpu,
  CheckCircle2,
} from 'lucide-react';
import { useAgentStore } from '../store/useAgentStore';
import { CapabilityCategory } from '../types/agent';
import { PageHeader } from '../components/layout/PageHeader';
import { AgentCard } from '../components/cards/AgentCard';
import { CapabilityCard } from '../components/cards/CapabilityCard';
import { Card } from '../components/cards/Card';

const CATEGORY_OPTIONS: Array<CapabilityCategory | 'All'> = [
  'All',
  'Commerce',
  'Knowledge',
  'Security',
  'Orchestration',
  'Compute',
  'Data Synthesis',
];

export const Discovery: React.FC = () => {
  const {
    agents,
    searchQuery,
    selectedCategory,
    setSelectedCategory,
    minTrustScore,
    setMinTrustScore,
    openAgentModal,
    endorseAgentTrust,
    triggerAgentHandshake,
  } = useAgentStore();

  const [viewMode, setViewMode] = useState<'capabilities' | 'agents'>(
    'capabilities'
  );
  const [handshakeBanner, setHandshakeBanner] = useState<string | null>(null);

  const filteredAgents = agents.filter((agent) => {
    const matchesTrust = agent.trust.overallScore >= minTrustScore;
    const matchesCategory =
      selectedCategory === 'All' ||
      agent.primaryCategory === selectedCategory ||
      agent.capabilities.some((c) => c.category === selectedCategory);

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      agent.name.toLowerCase().includes(q) ||
      agent.domain.toLowerCase().includes(q) ||
      agent.capabilities.some(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.slug.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      );

    return matchesTrust && matchesCategory && matchesSearch;
  });

  const flattenedCapabilities = filteredAgents.flatMap((agent) =>
    agent.capabilities
      .filter(
        (cap) =>
          selectedCategory === 'All' || cap.category === selectedCategory
      )
      .map((capability) => ({ capability, agent }))
  );

  const handleCapabilityExchange = (
    targetAgentId: string,
    capabilitySlug: string
  ) => {
    const caller =
      agents.find((a) => a.id !== targetAgentId) || agents[0];
    triggerAgentHandshake(caller.id, targetAgentId);
    const target = agents.find((a) => a.id === targetAgentId);
    setHandshakeBanner(
      `Executed A2A capability exchange "${capabilitySlug}" between ${caller.domain} and ${target?.domain}`
    );
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Semantic Agent & Capability Discovery"
        subtitle="Query deterministic JSON-LD schemas across the Open Agentic Web, filter by minimum cryptographic trust score, and initiate capability handshakes."
        badgeText="Capability Exchange Engine"
        icon={Compass}
        actions={
          <div className="inline-flex rounded-xl bg-slate-900 p-1 border border-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('capabilities')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'capabilities'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Capabilities ({flattenedCapabilities.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('agents')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'agents'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              Agents ({filteredAgents.length})
            </button>
          </div>
        }
      />

      {handshakeBanner && (
        <div className="p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between gap-4 text-xs sm:text-sm text-cyan-200">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            {handshakeBanner}
          </span>
          <button
            type="button"
            onClick={() => setHandshakeBanner(null)}
            className="text-xs text-cyan-300 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Discovery Filter Controls */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORY_OPTIONS.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-indigo-600/30 to-cyan-500/20 text-white border-indigo-500/50'
                    : 'bg-slate-900/90 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Minimum Trust Threshold Slider */}
          <div className="flex items-center gap-4 bg-slate-900/90 px-4 py-2.5 rounded-xl border border-slate-800 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
            <div className="flex items-center gap-3">
              <label
                htmlFor="trust-slider"
                className="text-xs font-medium text-slate-300 whitespace-nowrap"
              >
                Min Trust Score:{' '}
                <strong className="text-emerald-400 font-mono">
                  {minTrustScore}/100
                </strong>
              </label>
              <input
                id="trust-slider"
                type="range"
                min={0}
                max={98}
                step={2}
                value={minTrustScore}
                onChange={(e) => setMinTrustScore(Number(e.target.value))}
                className="w-28 accent-indigo-500 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Results View */}
      {viewMode === 'capabilities' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {flattenedCapabilities.map(({ capability, agent }) => (
            <CapabilityCard
              key={capability.id}
              capability={capability}
              agent={agent}
              onInvokeHandshake={handleCapabilityExchange}
            />
          ))}
        </div>
      ) : (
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
      )}
    </div>
  );
};

