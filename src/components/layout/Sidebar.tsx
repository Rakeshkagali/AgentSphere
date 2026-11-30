import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  Workflow,
  Store,
  KeyRound,
  Globe,
  Database,
  Compass,
  Terminal,
  FileJson,
  ShieldCheck,
  Network,
  Orbit,
  Radio,
  Sparkles,
  X,
} from 'lucide-react';
import { useAgentStore } from '../../store/useAgentStore';
import { cn } from '../../utils/cn';

interface SidebarProps {
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS = [
  {
    name: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
    badge: 'Live',
  },
  {
    name: 'Executive Overview',
    path: '/executive',
    icon: BarChart3,
    badge: 'Charts',
  },
  {
    name: 'Workflow Studio',
    path: '/workflow-studio',
    icon: Workflow,
    badge: 'Flow',
  },
  {
    name: 'Agent Marketplace',
    path: '/marketplace',
    icon: Store,
    badge: 'Rank',
  },
  {
    name: 'Live Agent Registry',
    path: '/live-registry',
    icon: Globe,
    badge: 'Import',
  },
  {
    name: 'Agent Playground',
    path: '/playground',
    icon: Terminal,
    badge: 'RPC',
  },
  {
    name: 'Manifest Builder',
    path: '/manifest-builder',
    icon: FileJson,
    badge: 'JSON',
  },
  {
    name: 'Trust Verification',
    path: '/trust-verification',
    icon: KeyRound,
    badge: 'Crypto',
  },
  {
    name: 'Trust Center',
    path: '/trust',
    icon: ShieldCheck,
    badge: 'Auto',
  },
  {
    name: 'Agent Directory',
    path: '/registry',
    icon: Database,
    badge: 'DID',
  },
  {
    name: 'Discovery',
    path: '/discovery',
    icon: Compass,
    badge: 'Schema',
  },
  {
    name: 'Network Visualization',
    path: '/network',
    icon: Network,
    badge: 'Mesh',
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  isOpenMobile,
  onCloseMobile,
}) => {
  const { agents, connections, workflows, isLiveSimulationActive } =
    useAgentStore();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-screen w-72 bg-sphere-surface/95 backdrop-blur-2xl border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto shrink-0',
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Top Brand Section */}
        <div className="overflow-y-auto">
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                <Orbit className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-base tracking-tight text-white">
                    AgentSphere
                  </span>
                  <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold uppercase rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    v3.0
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Open Agentic Orchestrator
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="px-3 py-3">
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Orchestration Platform
            </p>
            <nav className="space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      cn(
                        'group flex items-center justify-between px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200',
                        isActive
                          ? 'bg-gradient-to-r from-indigo-600/25 to-cyan-500/10 text-white border border-indigo-500/40 shadow-[0_0_20px_-5px_rgba(99,102,241,0.35)]'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className="flex items-center gap-2.5">
                          <Icon
                            className={cn(
                              'w-4 h-4 transition-colors',
                              isActive
                                ? 'text-indigo-400'
                                : 'text-slate-400 group-hover:text-slate-200'
                            )}
                          />
                          <span>{item.name}</span>
                        </div>
                        <span
                          className={cn(
                            'text-[10px] font-mono px-1.5 py-0.5 rounded border',
                            isActive
                              ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                              : 'bg-slate-900/80 text-slate-500 border-slate-800'
                          )}
                        >
                          {item.badge}
                        </span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom Mesh Telemetry Box */}
        <div className="p-3.5 m-3 rounded-2xl bg-gradient-to-b from-slate-900/95 to-sphere-bg border border-slate-800/90 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Radio
                className={cn(
                  'w-3.5 h-3.5',
                  isLiveSimulationActive
                    ? 'text-emerald-400 animate-pulse'
                    : 'text-slate-500'
                )}
              />
              Mesh Persistence
            </span>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              SAVED
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-0.5 text-center">
            <div className="p-1.5 rounded-lg bg-slate-950/70 border border-slate-800/80">
              <p className="text-[9px] text-slate-400">Agents</p>
              <p className="text-xs font-bold text-white font-mono">
                {agents.length}
              </p>
            </div>
            <div className="p-1.5 rounded-lg bg-slate-950/70 border border-slate-800/80">
              <p className="text-[9px] text-slate-400">Flows</p>
              <p className="text-xs font-bold text-indigo-400 font-mono">
                {workflows.length}
              </p>
            </div>
            <div className="p-1.5 rounded-lg bg-slate-950/70 border border-slate-800/80">
              <p className="text-[9px] text-slate-400">Links</p>
              <p className="text-xs font-bold text-cyan-400 font-mono">
                {connections.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <Sparkles className="w-3 h-3 text-indigo-400 shrink-0" />
            <span className="truncate">WebCrypto + Zustand Persist Active</span>
          </div>
        </div>
      </aside>
    </>
  );
};
