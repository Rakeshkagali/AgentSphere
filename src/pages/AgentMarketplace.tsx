import React, { useState, useMemo } from 'react';
import {
  Store,
  Award,
  Flame,
  Sparkles,
  Search,
  ArrowUpDown,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useAgentStore } from '../store/useAgentStore';
import { CapabilityCategory } from '../types/agent';
import { PageHeader } from '../components/layout/PageHeader';
import { AgentCard } from '../components/cards/AgentCard';
import { Card } from '../components/cards/Card';
import { Badge } from '../components/ui/Badge';
import { formatCompactNumber } from '../utils/formatters';

const CATEGORIES: Array<CapabilityCategory | 'All'> = [
  'All',
  'Commerce',
  'Knowledge',
  'Security',
  'Orchestration',
  'Compute',
  'Data Synthesis',
];

type SortOption = 'trust' | 'popularity' | 'newest' | 'latency';

export const AgentMarketplace: React.FC = () => {
  const {
    agents,
    searchQuery,
    openAgentModal,
    endorseAgentTrust,
  } = useAgentStore();

  const [categoryFilter, setCategoryFilter] = useState<
    CapabilityCategory | 'All'
  >('All');
  const [localSearch, setLocalSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('trust');

  // Spotlight Shelves
  const topTrustedAgents = useMemo(
    () =>
      [...agents]
        .sort((a, b) => b.trust.overallScore - a.trust.overallScore)
        .slice(0, 3),
    [agents]
  );

  const newestAgents = useMemo(
    () =>
      [...agents]
        .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))
        .slice(0, 3),
    [agents]
  );

  const mostUsedAgents = useMemo(
    () =>
      [...agents]
        .sort(
          (a, b) =>
            b.telemetry.totalInteractions - a.telemetry.totalInteractions
        )
        .slice(0, 3),
    [agents]
  );

  const filteredAndSortedAgents = useMemo(() => {
    const combinedQuery = `${localSearch} ${searchQuery}`.toLowerCase().trim();
    return agents
      .filter((agent) => {
        const matchesCat =
          categoryFilter === 'All' ||
          agent.primaryCategory === categoryFilter ||
          agent.capabilities.some((c) => c.category === categoryFilter);
        const matchesQuery =
          !combinedQuery ||
          agent.name.toLowerCase().includes(combinedQuery) ||
          agent.domain.toLowerCase().includes(combinedQuery) ||
          agent.description.toLowerCase().includes(combinedQuery) ||
          agent.tags.some((t) => t.toLowerCase().includes(combinedQuery));
        return matchesCat && matchesQuery;
      })
      .sort((a, b) => {
        if (sortBy === 'trust') {
          return b.trust.overallScore - a.trust.overallScore;
        }
        if (sortBy === 'popularity') {
          return b.telemetry.totalInteractions - a.telemetry.totalInteractions;
        }
        if (sortBy === 'newest') {
          return b.registeredAt.localeCompare(a.registeredAt);
        }
        return a.telemetry.avgLatencyMs - b.telemetry.avgLatencyMs;
      });
  }, [agents, categoryFilter, localSearch, searchQuery, sortBy]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Open Agentic Web Marketplace"
        subtitle="Discover, compare, and integrate verified autonomous agents ranked by real-time 40/20/20/20 Trust Score, A2A invocation popularity, and release recency."
        badgeText="FEATURE 5 • Sovereign Agent Exchange"
        icon={Store}
      />

      {/* 3 Spotlight Shelves: Top Trusted, Most Used, Newest */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Top Trusted Shelf */}
        <Card className="border-emerald-500/30">
          <div className="flex items-center justify-between mb-3">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Award className="w-4 h-4" />
              Top Trusted Agents
            </span>
            <Badge variant="emerald">By Trust Index</Badge>
          </div>
          <div className="space-y-2.5">
            {topTrustedAgents.map((a, idx) => (
              <div
                key={a.id}
                onClick={() => openAgentModal(a.id)}
                className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 cursor-pointer flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 h-5 rounded-md bg-emerald-500/15 text-emerald-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">
                      {a.name}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400 truncate">
                      {a.domain}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-mono font-extrabold text-emerald-400 shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {a.trust.overallScore}/100
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Most Used Agents Shelf */}
        <Card className="border-cyan-500/30">
          <div className="flex items-center justify-between mb-3">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <Flame className="w-4 h-4" />
              Most Used Agents
            </span>
            <Badge variant="cyan">By A2A Volume</Badge>
          </div>
          <div className="space-y-2.5">
            {mostUsedAgents.map((a, idx) => (
              <div
                key={a.id}
                onClick={() => openAgentModal(a.id)}
                className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 cursor-pointer flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 h-5 rounded-md bg-cyan-500/15 text-cyan-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">
                      {a.name}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400 truncate">
                      {a.domain}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-mono font-extrabold text-cyan-300 shrink-0">
                  <Zap className="w-3.5 h-3.5" />
                  {formatCompactNumber(a.telemetry.totalInteractions)} calls
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Newest Agents Shelf */}
        <Card className="border-indigo-500/30">
          <div className="flex items-center justify-between mb-3">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-400">
              <Sparkles className="w-4 h-4" />
              Newest Agents
            </span>
            <Badge variant="indigo">Recently Added</Badge>
          </div>
          <div className="space-y-2.5">
            {newestAgents.map((a, idx) => (
              <div
                key={a.id}
                onClick={() => openAgentModal(a.id)}
                className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-indigo-500/40 cursor-pointer flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 h-5 rounded-md bg-indigo-500/15 text-indigo-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">
                      {a.name}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400 truncate">
                      {a.domain}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-indigo-300 shrink-0">
                  {a.registeredAt}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Search, Category Filter & Ranking Controls */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  categoryFilter === cat
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search marketplace..."
                className="pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
              <ArrowUpDown className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-xs text-slate-400">Rank by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-xs font-semibold text-white focus:outline-none"
              >
                <option value="trust" className="bg-slate-900">
                  Trust Ranking (Highest Score)
                </option>
                <option value="popularity" className="bg-slate-900">
                  Popularity Ranking (Most Invoked)
                </option>
                <option value="newest" className="bg-slate-900">
                  Newest Registered
                </option>
                <option value="latency" className="bg-slate-900">
                  Lowest Latency (Fastest)
                </option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Full Marketplace Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredAndSortedAgents.map((agent) => (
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

