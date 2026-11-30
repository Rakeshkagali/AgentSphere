import React, { useState } from 'react';
import {
  Network,
  Zap,
  Radio,
  Send,
  ShieldCheck,
  Terminal,
  Activity,
  ExternalLink,
} from 'lucide-react';
import { useAgentStore } from '../store/useAgentStore';
import { agentRuntime, SimulatedA2APacket } from '../runtime/agentRuntime';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/cards/Card';
import { Badge } from '../components/ui/Badge';
import { getStatusMeta } from '../utils/formatters';
import { cn } from '../utils/cn';

export const NetworkVisualization: React.FC = () => {
  const {
    agents,
    connections,
    selectedAgentId,
    selectAgent,
    isLiveSimulationActive,
    triggerAgentHandshake,
    openAgentModal,
  } = useAgentStore();

  const [sourceId, setSourceId] = useState<string>(agents[0]?.id || '');
  const [targetId, setTargetId] = useState<string>(
    agents[2]?.id || agents[1]?.id || ''
  );
  const [dispatchNotice, setDispatchNotice] = useState<string | null>(null);
  const [latestPacket, setLatestPacket] = useState<SimulatedA2APacket | null>(
    () =>
      agents.length >= 2
        ? agentRuntime.createHandshakePacket(
            agents[0],
            agents[2] || agents[1],
            connections[0]
          )
        : null
  );

  React.useEffect(() => {
    if (!agents.some((a) => a.id === sourceId) && agents[0]) {
      setSourceId(agents[0].id);
    }
    if (!agents.some((a) => a.id === targetId) && (agents[2] || agents[1])) {
      setTargetId((agents[2] || agents[1]).id);
    }
  }, [agents, sourceId, targetId]);

  const selectedAgent =
    agents.find((a) => a.id === selectedAgentId) || agents[0];

  const handleDispatchHandshake = () => {
    if (!sourceId || !targetId || sourceId === targetId) return;
    triggerAgentHandshake(sourceId, targetId);

    const src = agents.find((a) => a.id === sourceId);
    const dst = agents.find((a) => a.id === targetId);
    if (src && dst) {
      const packet = agentRuntime.createHandshakePacket(src, dst);
      setLatestPacket(packet);
      selectAgent(dst.id);
      setDispatchNotice(
        `Dispatched A2A frame (${packet.packetId}) from ${src.domain} → ${dst.domain} (${packet.latencyMs}ms)`
      );
      setTimeout(() => setDispatchNotice(null), 3500);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Agent-to-Agent Communication Mesh"
        subtitle="Interactive topology graph visualizing autonomous DID handshakes, capability routing channels, and real-time JSON-RPC packet inspection."
        badgeText="A2A Topology Visualizer"
        icon={Network}
        actions={
          <div className="flex items-center gap-2">
            <Badge
              variant="emerald"
              dot
              dotClassName={
                isLiveSimulationActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'
              }
            >
              {isLiveSimulationActive ? 'Live Telemetry Flow' : 'Flow Paused'}
            </Badge>
          </div>
        }
      />

      {/* Interactive Handshake Simulator Bar */}
      <Card className="p-4 sm:p-5 border-indigo-500/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              Simulate Cross-Website Agent Capability Handshake
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select an initiator agent and a target peer to dispatch a cryptographically signed A2A invocation frame
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-mono"
            >
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  From: {a.domain}
                </option>
              ))}
            </select>

            <span className="text-xs font-mono text-slate-500">→</span>

            <select
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-mono"
            >
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  To: {a.domain}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleDispatchHandshake}
              disabled={sourceId === targetId}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-40 text-white shadow-md transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              Dispatch A2A Frame
            </button>
          </div>
        </div>
        {dispatchNotice && (
          <div className="mt-3 pt-3 border-t border-slate-800 text-xs font-mono text-emerald-300 flex items-center justify-between">
            <span>✓ {dispatchNotice}</span>
            <span className="text-slate-500">Live Trust & Telemetry Updated</span>
          </div>
        )}
      </Card>

      {/* Main Topology Canvas + Side Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Interactive SVG Graph Canvas */}
        <Card
          noPadding
          className="xl:col-span-8 overflow-hidden relative bg-[#070B16] border-slate-800 flex flex-col justify-between"
        >
          <div className="px-5 py-3.5 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/60">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Radio className="w-4 h-4 text-indigo-400" />
              <span className="font-semibold">
                Mesh Coordinate Space (Click any agent node to inspect)
              </span>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400" /> Active A2A
                Stream
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" /> Verified
                DID Node
              </span>
            </div>
          </div>

          {/* SVG Topology Viewport */}
          <div className="relative w-full h-[480px] sm:h-[540px] select-none overflow-hidden">
            <svg
              viewBox="0 0 880 540"
              className="w-full h-full"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="edgeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.65" />
                </linearGradient>
              </defs>

              {/* Concentric Orbit Rings */}
              <circle
                cx="440"
                cy="280"
                r="140"
                fill="none"
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              <circle
                cx="440"
                cy="280"
                r="235"
                fill="none"
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray="4 8"
              />

              {/* Connection Edges & Animated Data Packets */}
              {connections.map((conn) => {
                const src = agents.find((a) => a.id === conn.sourceAgentId);
                const dst = agents.find((a) => a.id === conn.targetAgentId);
                if (!src || !dst) return null;

                const isHighlighted =
                  selectedAgent?.id === src.id || selectedAgent?.id === dst.id;

                const midX = (src.coordinates.x + dst.coordinates.x) / 2;
                const midY = (src.coordinates.y + dst.coordinates.y) / 2 - 18;

                return (
                  <g key={conn.id}>
                    <line
                      x1={src.coordinates.x}
                      y1={src.coordinates.y}
                      x2={dst.coordinates.x}
                      y2={dst.coordinates.y}
                      stroke={isHighlighted ? 'url(#edgeGradient)' : '#1E293B'}
                      strokeWidth={isHighlighted ? 2.5 : 1.5}
                      strokeDasharray={
                        conn.status === 'handshaking' ? '6 4' : undefined
                      }
                    />

                    {/* Animated Packet Dot along Edge */}
                    {isLiveSimulationActive && (
                      <circle r="4" fill="#22D3EE">
                        <animateMotion
                          dur={`${Math.max(1.8, 5 - conn.messagesPerMin / 60)}s`}
                          repeatCount="indefinite"
                          path={`M ${src.coordinates.x} ${src.coordinates.y} L ${dst.coordinates.x} ${dst.coordinates.y}`}
                        />
                      </circle>
                    )}

                    {/* Edge Protocol Label */}
                    {isHighlighted && (
                      <g transform={`translate(${midX}, ${midY})`}>
                        <rect
                          x="-62"
                          y="-10"
                          width="124"
                          height="20"
                          rx="6"
                          fill="#0B0F1D"
                          stroke="#334155"
                          strokeWidth="1"
                        />
                        <text
                          textAnchor="middle"
                          dy="4"
                          fill="#94A3B8"
                          fontSize="9.5"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {conn.capabilitySlug.slice(0, 18)}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Agent Nodes */}
              {agents.map((agent) => {
                const isSelected = selectedAgent?.id === agent.id;

                return (
                  <g
                    key={agent.id}
                    transform={`translate(${agent.coordinates.x}, ${agent.coordinates.y})`}
                    onClick={() => selectAgent(agent.id)}
                    className="cursor-pointer group"
                  >
                    {/* Selected Halo */}
                    {isSelected && (
                      <circle
                        r="56"
                        fill="url(#nodeGlow)"
                        className="animate-pulse"
                      />
                    )}

                    {/* Outer Ring */}
                    <circle
                      r={isSelected ? '34' : '29'}
                      fill="#0D1322"
                      stroke={isSelected ? '#6366F1' : '#334155'}
                      strokeWidth={isSelected ? '3' : '2'}
                    />

                    {/* Inner Core */}
                    <circle
                      r="22"
                      fill={isSelected ? '#312E81' : '#1E293B'}
                    />

                    {/* Agent Initials */}
                    <text
                      textAnchor="middle"
                      dy="5"
                      fill="#FFFFFF"
                      fontSize="13"
                      fontWeight="700"
                      fontFamily="Inter, sans-serif"
                    >
                      {agent.name.slice(0, 2).toUpperCase()}
                    </text>

                    {/* Trust Score Pill on Node */}
                    <g transform="translate(22, -22)">
                      <rect
                        x="-16"
                        y="-9"
                        width="32"
                        height="18"
                        rx="9"
                        fill="#064E3B"
                        stroke="#10B981"
                        strokeWidth="1"
                      />
                      <text
                        textAnchor="middle"
                        dy="4"
                        fill="#6EE7B7"
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {agent.trust.overallScore}
                      </text>
                    </g>

                    {/* Node Domain Label Below */}
                    <g transform="translate(0, 48)">
                      <rect
                        x="-78"
                        y="-12"
                        width="156"
                        height="24"
                        rx="6"
                        fill="#090D18"
                        stroke={isSelected ? '#6366F1' : '#1E293B'}
                        strokeWidth="1"
                      />
                      <text
                        textAnchor="middle"
                        dy="4"
                        fill={isSelected ? '#E0E7FF' : '#CBD5E1'}
                        fontSize="11"
                        fontWeight="600"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {agent.domain}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Bottom Bar inside Canvas */}
          <div className="px-5 py-3 border-t border-slate-800/80 bg-slate-900/50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              Selected Node:{' '}
              <strong className="text-white">{selectedAgent.name}</strong> (
              {selectedAgent.did})
            </span>
            <span className="font-mono text-cyan-400">
              Active Peers: {selectedAgent.telemetry.activePeers} • Protocol:{' '}
              {selectedAgent.protocol}
            </span>
          </div>
        </Card>

        {/* Right Column: Selected Node Details + Live Packet Console */}
        <div className="xl:col-span-4 space-y-6">
          {/* Selected Node Inspector */}
          <Card>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-400">
                  Selected Mesh Node
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">
                  {selectedAgent.name}
                </h3>
                <p className="text-xs font-mono text-slate-400">
                  {selectedAgent.domain}
                </p>
              </div>
              <span
                className={cn(
                  'px-2.5 py-0.5 rounded-full text-xs font-medium border',
                  getStatusMeta(selectedAgent.status).badgeClass
                )}
              >
                {getStatusMeta(selectedAgent.status).label}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Trust Score
                </span>
                <p className="text-base font-bold text-emerald-400 mt-0.5">
                  {selectedAgent.trust.overallScore}/100
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  Mean Latency
                </span>
                <p className="text-base font-bold text-white mt-0.5">
                  {selectedAgent.telemetry.avgLatencyMs}ms
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Connected Peer Channels
              </p>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {connections
                  .filter(
                    (c) =>
                      c.sourceAgentId === selectedAgent.id ||
                      c.targetAgentId === selectedAgent.id
                  )
                  .map((conn) => {
                    const peerId =
                      conn.sourceAgentId === selectedAgent.id
                        ? conn.targetAgentId
                        : conn.sourceAgentId;
                    const peer = agents.find((a) => a.id === peerId);
                    if (!peer) return null;

                    return (
                      <div
                        key={conn.id}
                        className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs flex items-center justify-between"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-200 truncate">
                            {peer.name}
                          </p>
                          <p className="font-mono text-[11px] text-indigo-400 truncate">
                            {conn.capabilitySlug}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-emerald-400 shrink-0">
                          {conn.messagesPerMin}/min
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => openAgentModal(selectedAgent.id)}
              className="mt-4 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-200 border border-indigo-500/30 transition-colors"
            >
              Inspect /.well-known/agent.json
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </Card>

          {/* A2A JSON-RPC Wire Envelope Inspector */}
          {latestPacket && (
            <Card>
              <div className="flex items-center justify-between mb-3">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400">
                  <Terminal className="w-4 h-4" />
                  A2A Wire Frame Inspector
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {latestPacket.latencyMs}ms RTT
                </span>
              </div>

              <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-cyan-200 overflow-x-auto leading-relaxed">
                {latestPacket.envelopePreview}
              </pre>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

