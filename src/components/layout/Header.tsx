import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  PlusCircle,
  Radio,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { useAgentStore } from '../../store/useAgentStore';
import { cn } from '../../utils/cn';

interface HeaderProps {
  onOpenMobileSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileSidebar }) => {
  const navigate = useNavigate();
  const {
    searchQuery,
    setSearchQuery,
    isLiveSimulationActive,
    toggleLiveSimulation,
    setDemoModalOpen,
  } = useAgentStore();

  const handleGlobalSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 bg-sphere-bg/85 backdrop-blur-xl border-b border-slate-800/80 flex items-center justify-between gap-4">
      {/* Left: Hamburger + Global Search */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white lg:hidden"
          aria-label="Toggle navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={handleGlobalSearchChange}
            placeholder="Search agents, domains, DIDs, capabilities..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/60 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Right: One-Click Judge Demo Mode + Actions */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={toggleLiveSimulation}
          className={cn(
            'hidden xl:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all',
            isLiveSimulationActive
              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
              : 'bg-slate-900 text-slate-400 border-slate-800'
          )}
        >
          <Radio
            className={cn(
              'w-3.5 h-3.5',
              isLiveSimulationActive && 'animate-pulse text-emerald-400'
            )}
          />
          <span>
            A2A Stream: {isLiveSimulationActive ? 'Active' : 'Paused'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/workflow-studio')}
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 transition-colors"
        >
          <Workflow className="w-3.5 h-3.5 text-cyan-400" />
          Workflow Studio
        </button>

        {/* FEATURE 6: One-Click Demo Mode Button */}
        <button
          type="button"
          onClick={() => setDemoModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 hover:from-amber-400 hover:to-pink-400 text-white shadow-lg shadow-amber-500/20 transition-all"
        >
          <Sparkles className="w-4 h-4" />
          <span>Judge Demo Mode</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/live-registry')}
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-md shadow-indigo-500/20 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Import Agent</span>
        </button>
      </div>
    </header>
  );
};
