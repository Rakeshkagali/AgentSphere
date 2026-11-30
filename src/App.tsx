import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { ExecutiveOverview } from './pages/ExecutiveOverview';
import { WorkflowStudio } from './pages/WorkflowStudio';
import { AgentMarketplace } from './pages/AgentMarketplace';
import { TrustVerification } from './pages/TrustVerification';
import { LiveAgentRegistry } from './pages/LiveAgentRegistry';
import { AgentPlayground } from './pages/AgentPlayground';
import { ManifestBuilder } from './pages/ManifestBuilder';
import { AgentRegistry } from './pages/AgentRegistry';
import { Discovery } from './pages/Discovery';
import { TrustCenter } from './pages/TrustCenter';
import { NetworkVisualization } from './pages/NetworkVisualization';

export const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="executive" element={<ExecutiveOverview />} />
          <Route path="workflow-studio" element={<WorkflowStudio />} />
          <Route path="marketplace" element={<AgentMarketplace />} />
          <Route path="trust-verification" element={<TrustVerification />} />
          <Route path="live-registry" element={<LiveAgentRegistry />} />
          <Route path="playground" element={<AgentPlayground />} />
          <Route path="manifest-builder" element={<ManifestBuilder />} />
          <Route path="registry" element={<AgentRegistry />} />
          <Route path="discovery" element={<Discovery />} />
          <Route path="trust" element={<TrustCenter />} />
          <Route path="network" element={<NetworkVisualization />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

export default App;
