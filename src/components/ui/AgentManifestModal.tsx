import React, { useState } from 'react';
import {
  X,
  Copy,
  Check,
  ShieldCheck,
  Globe,
  FileJson,
  Zap,
} from 'lucide-react';
import { useAgentStore } from '../../store/useAgentStore';
import { agentRegistryService } from '../../services/agentRegistryService';
import { getStatusMeta, getTrustTierBadge } from '../../utils/formatters';
import { cn } from '../../utils/cn';

export const AgentManifestModal: React.FC = () => {
  const { agents, inspectedModalAgentId, openAgentModal } = useAgentStore();
  const [copied, setCopied] = useState(false);

  const agent = agents.find((a) => a.id === inspectedModalAgentId);
  if (!agent) return null;

  const manifestJson = agentRegistryService.buildWellKnownManifest(agent);
  const statusMeta = getStatusMeta(agent.status);
  const tierBadge = getTrustTierBadge(agent.trust.tier);

  const handleCopy = () => {
    navigator.clipboard.writeText(manifestJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl rounded-2xl bg-sphere-surface border border-slate-700/80 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-sphere-card/80">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center text-white font-bold text-sm',
                agent.avatarGradient
              )}
            >
              {agent.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                {agent.name}
                <span
                  className={cn(
                    'px-2 py-0.5 rounded-full text-[11px] font-medium border',
                    statusMeta.badgeClass
                  )}
                >
                  {statusMeta.label}
                </span>
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                {agent.manifestUrl}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openAgentModal(null)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[78vh] overflow-y-auto space-y-5">
          {/* Identity & Trust Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                Verified Web Origin
              </div>
              <p className="mt-1 text-sm font-semibold text-white truncate">
                https://{agent.domain}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Trust Standing
              </div>
              <p className="mt-1 text-sm font-semibold text-emerald-400">
                {agent.trust.overallScore}/100 ({tierBadge.label})
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                 Transport Protocol
              </div>
              <p className="mt-1 text-sm font-semibold text-cyan-300 font-mono">
                {agent.protocol}
              </p>
            </div>
          </div>

          {/* Well-Known Agent Manifest JSON */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                <FileJson className="w-4 h-4 text-indigo-400" />
                /.well-known/agent.json Specification
              </span>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied Manifest
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy JSON
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-indigo-200 overflow-x-auto leading-relaxed">
              {manifestJson}
            </pre>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-sphere-card/60 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-mono truncate">
            DID: {agent.did}
          </span>
          <button
            type="button"
            onClick={() => openAgentModal(null)}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};

