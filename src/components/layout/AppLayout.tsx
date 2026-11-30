import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { AgentManifestModal } from '../ui/AgentManifestModal';
import { JudgeDemoModal } from '../demo/JudgeDemoModal';

export const AppLayout: React.FC = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-sphere-bg text-slate-100 relative selection:bg-indigo-500/30">
      {/* Subtle Ambient Background Grid & Glow */}
      <div className="fixed inset-0 bg-grid-pattern bg-grid-24 pointer-events-none opacity-60" />
      <div className="fixed inset-0 bg-radial-glow pointer-events-none" />

      {/* Responsive Sidebar Navigation */}
      <Sidebar
        isOpenMobile={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <Header onOpenMobileSidebar={() => setMobileSidebarOpen(true)} />

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>

        <footer className="px-4 sm:px-8 py-4 border-t border-slate-800/70 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            AgentSphere — Open Agentic Web Orchestration Platform • W3C DID:WEB,
            WebCrypto & ReactFlow Powered
          </span>
          <span className="font-mono text-slate-400">
            Mesh Integrity: 99.98% • LocalStorage Persistence Enabled
          </span>
        </footer>
      </div>

      {/* Global Manifest Inspector Modal */}
      <AgentManifestModal />

      {/* Global One-Click Judge Demo Mode Modal */}
      <JudgeDemoModal />
    </div>
  );
};
