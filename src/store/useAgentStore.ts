import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  AgentConnection,
  AgentNode,
  CapabilityCategory,
  ImportedManifestRecord,
  NewAgentRegistrationPayload,
  PlaygroundHistoryEntry,
  PublicAgentManifest,
  SavedWorkflow,
  SignedMessageRecord,
  StoredCryptoIdentity,
  TrustAuditEvent,
  WorkflowExecutionReport,
} from '../types/agent';
import {
  INITIAL_AGENTS,
  INITIAL_CONNECTIONS,
  INITIAL_TRUST_EVENTS,
} from '../data/mockAgents';
import { agentRegistryService } from '../services/agentRegistryService';
import { trustScoreEngine } from '../services/trustScoreEngine';
import { agentRuntime, RuntimeTelemetryState } from '../runtime/runtime';

export const DEFAULT_WORKFLOWS: SavedWorkflow[] = [
  {
    id: 'wf-search-analysis-rec',
    name: 'Search → Security Analysis → Settlement Pipeline',
    description:
      'Multi-agent pipeline where AetherSearch synthesizes market data, SentinelGuard audits payload safety, and NexusPay executes atomic settlement.',
    createdAt: '2026-11-25',
    nodes: [
      {
        id: 'node-input-1',
        type: 'inputNode',
        position: { x: 40, y: 170 },
        data: {
          label: 'Trigger Input Payload',
          kind: 'inputNode',
          initialPayloadJson:
            '{\n  "intent": "Procure 8x H200 Spot Compute Cluster",\n  "maxBudgetUsdc": 1250,\n  "requireZeroTrustAudit": true\n}',
          executionStatus: 'idle',
        },
      },
      {
        id: 'node-agent-search',
        type: 'agentNode',
        position: { x: 310, y: 70 },
        data: {
          label: 'Search Agent',
          kind: 'agentNode',
          agentId: 'agent-aether-search',
          agentName: 'AetherSearch Deep Indexer',
          agentDomain: 'index.aethersearch.ai',
          capabilitySlug: 'knowledge.grounded_synthesis',
          trustScore: 97,
          executionStatus: 'idle',
        },
      },
      {
        id: 'node-agent-analysis',
        type: 'agentNode',
        position: { x: 610, y: 70 },
        data: {
          label: 'Analysis & Security Agent',
          kind: 'agentNode',
          agentId: 'agent-sentinel-guard',
          agentName: 'SentinelGuard Zero-Trust Auditor',
          agentDomain: 'audit.sentinelguard.io',
          capabilitySlug: 'security.payload_firewall',
          trustScore: 100,
          executionStatus: 'idle',
        },
      },
      {
        id: 'node-decision-1',
        type: 'decisionNode',
        position: { x: 610, y: 260 },
        data: {
          label: 'Trust & SLA Gate',
          kind: 'decisionNode',
          conditionExpression: 'trustScore >= 90 && threatScore === 0',
          executionStatus: 'idle',
        },
      },
      {
        id: 'node-agent-rec',
        type: 'agentNode',
        position: { x: 910, y: 160 },
        data: {
          label: 'Recommendation & Settlement Agent',
          kind: 'agentNode',
          agentId: 'agent-nexus-pay',
          agentName: 'NexusPay Settlement Agent',
          agentDomain: 'checkout.nexuspay.io',
          capabilitySlug: 'commerce.atomic_escrow',
          trustScore: 99,
          executionStatus: 'idle',
        },
      },
      {
        id: 'node-output-1',
        type: 'outputNode',
        position: { x: 1210, y: 170 },
        data: {
          label: 'Final Pipeline Output',
          kind: 'outputNode',
          executionStatus: 'idle',
        },
      },
    ],
    edges: [
      {
        id: 'e-in-search',
        source: 'node-input-1',
        target: 'node-agent-search',
        animated: true,
      },
      {
        id: 'e-search-analysis',
        source: 'node-agent-search',
        target: 'node-agent-analysis',
        animated: true,
      },
      {
        id: 'e-analysis-decision',
        source: 'node-agent-analysis',
        target: 'node-decision-1',
        animated: true,
      },
      {
        id: 'e-decision-rec',
        source: 'node-decision-1',
        target: 'node-agent-rec',
        animated: true,
      },
      {
        id: 'e-rec-out',
        source: 'node-agent-rec',
        target: 'node-output-1',
        animated: true,
      },
    ],
  },
];

interface AgentSphereState {
  agents: AgentNode[];
  connections: AgentConnection[];
  trustEvents: TrustAuditEvent[];
  workflows: SavedWorkflow[];
  workflowExecutions: WorkflowExecutionReport[];
  playgroundHistory: PlaygroundHistoryEntry[];
  importedManifests: ImportedManifestRecord[];
  cryptoIdentities: StoredCryptoIdentity[];
  signedMessages: SignedMessageRecord[];
  selectedAgentId: string | null;
  inspectedModalAgentId: string | null;
  isDemoModalOpen: boolean;
  searchQuery: string;
  selectedCategory: CapabilityCategory | 'All';
  selectedProtocol: string;
  minTrustScore: number;
  isLiveSimulationActive: boolean;
  runtimeMetrics: RuntimeTelemetryState;

  // Actions
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: CapabilityCategory | 'All') => void;
  setSelectedProtocol: (protocol: string) => void;
  setMinTrustScore: (score: number) => void;
  selectAgent: (id: string | null) => void;
  openAgentModal: (id: string | null) => void;
  setDemoModalOpen: (open: boolean) => void;
  toggleLiveSimulation: () => void;
  refreshRuntimeMetrics: () => void;
  registerNewAgent: (payload: NewAgentRegistrationPayload) => AgentNode;
  importManifestAgent: (
    manifest: PublicAgentManifest,
    sourceUrl: string,
    validationScore: number,
    latencyMs?: number
  ) => AgentNode;
  recordAgentExecutionMetrics: (
    agentId: string,
    latencyMs: number,
    success: boolean,
    validationScore?: number
  ) => void;
  addPlaygroundHistory: (entry: PlaygroundHistoryEntry) => void;
  saveWorkflow: (workflow: SavedWorkflow) => void;
  recordWorkflowExecution: (report: WorkflowExecutionReport) => void;
  addCryptoIdentity: (identity: StoredCryptoIdentity) => void;
  addSignedMessage: (record: SignedMessageRecord) => void;
  endorseAgentTrust: (agentId: string) => void;
  triggerAgentHandshake: (sourceId: string, targetId: string) => void;
  provisionJudgeDemoAgents: () => {
    demoAgents: AgentNode[];
    demoWorkflow: SavedWorkflow;
  };
  resetStorageToDefaults: () => void;
}

export const useAgentStore = create<AgentSphereState>()(
  persist(
    (set, get) => ({
      agents: INITIAL_AGENTS,
      connections: INITIAL_CONNECTIONS,
      trustEvents: INITIAL_TRUST_EVENTS,
      workflows: DEFAULT_WORKFLOWS,
      workflowExecutions: [],
      playgroundHistory: [],
      importedManifests: [],
      cryptoIdentities: [],
      signedMessages: [],
      selectedAgentId: INITIAL_AGENTS[0].id,
      inspectedModalAgentId: null,
      isDemoModalOpen: false,
      searchQuery: '',
      selectedCategory: 'All',
      selectedProtocol: 'All',
      minTrustScore: 0,
      isLiveSimulationActive: true,
      runtimeMetrics: agentRuntime.getMetricsSnapshot(),

      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
      setSelectedProtocol: (selectedProtocol) => set({ selectedProtocol }),
      setMinTrustScore: (minTrustScore) => set({ minTrustScore }),
      selectAgent: (selectedAgentId) => set({ selectedAgentId }),
      openAgentModal: (inspectedModalAgentId) => set({ inspectedModalAgentId }),
      setDemoModalOpen: (isDemoModalOpen) => set({ isDemoModalOpen }),
      toggleLiveSimulation: () =>
        set((state) => ({
          isLiveSimulationActive: !state.isLiveSimulationActive,
        })),
      refreshRuntimeMetrics: () =>
        set({ runtimeMetrics: agentRuntime.getMetricsSnapshot() }),

      registerNewAgent: (payload) => {
        const currentAgents = get().agents;
        const newAgent = agentRegistryService.createAgentFromPayload(
          payload,
          currentAgents.length
        );

        const newConnection: AgentConnection = {
          id: `conn-${Date.now()}`,
          sourceAgentId: newAgent.id,
          targetAgentId: 'agent-sentinel-guard',
          capabilitySlug: 'security.did_attest',
          protocol: newAgent.protocol,
          messagesPerMin: 48,
          latencyMs: 22,
          trustWeight: 0.9,
          status: 'active',
          lastPayloadSummary: `Initial DID registration handshake verified for ${newAgent.domain}`,
        };

        const newEvent: TrustAuditEvent = {
          id: `evt-${Date.now()}`,
          agentId: newAgent.id,
          agentName: newAgent.name,
          timestamp: 'Just now',
          eventType: 'attestation',
          summary: `Registered /.well-known/agent.json manifest and verified domain ownership for ${newAgent.domain}.`,
          scoreDelta: 2.5,
          verifierDid: 'did:web:audit.sentinelguard.io:zero-trust',
        };

        set((state) => ({
          agents: [newAgent, ...state.agents],
          connections: [newConnection, ...state.connections],
          trustEvents: [newEvent, ...state.trustEvents],
          selectedAgentId: newAgent.id,
          runtimeMetrics: agentRuntime.getMetricsSnapshot(),
        }));

        return newAgent;
      },

      importManifestAgent: (
        manifest,
        sourceUrl,
        validationScore,
        latencyMs = 36
      ) => {
        const currentAgents = get().agents;
        const domain = agentRegistryService.extractDomain(sourceUrl);

        const existingIndex = currentAgents.findIndex(
          (a) => a.domain.toLowerCase() === domain.toLowerCase()
        );

        const importedAgent = agentRegistryService.createAgentFromManifest(
          manifest,
          sourceUrl,
          validationScore,
          currentAgents.length,
          latencyMs
        );

        let nextAgents: AgentNode[];
        if (existingIndex >= 0) {
          importedAgent.id = currentAgents[existingIndex].id;
          importedAgent.coordinates = currentAgents[existingIndex].coordinates;
          nextAgents = currentAgents.map((a, i) =>
            i === existingIndex ? importedAgent : a
          );
        } else {
          nextAgents = [importedAgent, ...currentAgents];
        }

        const newConn: AgentConnection = {
          id: `conn-import-${Date.now()}`,
          sourceAgentId: importedAgent.id,
          targetAgentId: 'agent-sentinel-guard',
          capabilitySlug:
            importedAgent.capabilities[0]?.slug || 'security.did_attest',
          protocol: importedAgent.protocol,
          messagesPerMin: 52,
          latencyMs,
          trustWeight: Number(
            (importedAgent.trust.overallScore / 100).toFixed(2)
          ),
          status: 'active',
          lastPayloadSummary: `Discovered & validated /.well-known/agent.json from ${importedAgent.domain}`,
        };

        const newEvent: TrustAuditEvent = {
          id: `evt-import-${Date.now()}`,
          agentId: importedAgent.id,
          agentName: importedAgent.name,
          timestamp: 'Just now',
          eventType: 'manifest_imported',
          summary: `Live /.well-known/agent.json imported from ${importedAgent.domain} (Validation: ${validationScore}%, Automated Trust: ${importedAgent.trust.overallScore}/100).`,
          scoreDelta: 3.0,
          verifierDid: 'did:web:root.agentsphere.network:validator',
        };

        const manifestRecord: ImportedManifestRecord = {
          id: `imp-${Date.now()}`,
          domain: importedAgent.domain,
          manifestUrl: importedAgent.manifestUrl,
          importedAt: new Date().toLocaleTimeString(),
          validationScore,
          manifest,
        };

        set((state) => ({
          agents: nextAgents,
          connections:
            existingIndex >= 0
              ? state.connections
              : [newConn, ...state.connections],
          trustEvents: [newEvent, ...state.trustEvents],
          importedManifests: [manifestRecord, ...state.importedManifests],
          selectedAgentId: importedAgent.id,
          runtimeMetrics: agentRuntime.getMetricsSnapshot(),
        }));

        return importedAgent;
      },

      recordAgentExecutionMetrics: (
        agentId,
        latencyMs,
        success,
        validationScore
      ) => {
        const state = get();
        const target = state.agents.find((a) => a.id === agentId);
        if (!target) return;

        const prevTotal = target.telemetry.totalInteractions;
        const nextTotal = prevTotal + 1;

        const nextAvgLatency = Math.max(
          8,
          Math.round(target.telemetry.avgLatencyMs * 0.7 + latencyMs * 0.3)
        );

        const nextSuccessRate = Number(
          Math.min(
            100,
            Math.max(
              50,
              target.telemetry.successRatePct * 0.85 + (success ? 100 : 0) * 0.15
            )
          ).toFixed(2)
        );

        const nextValidationScore =
          validationScore ?? target.trust.validationScore;

        const recalc = trustScoreEngine.calculateTrustScore({
          successRatePct: nextSuccessRate,
          avgLatencyMs: nextAvgLatency,
          uptimePct: target.telemetry.uptimePct,
          validationScore: nextValidationScore,
        });

        const delta = Number(
          (recalc.overallScore - target.trust.overallScore).toFixed(1)
        );

        const updatedAgents = state.agents.map((a) => {
          if (a.id !== agentId) return a;
          return {
            ...a,
            telemetry: {
              ...a.telemetry,
              totalInteractions: nextTotal,
              avgLatencyMs: nextAvgLatency,
              successRatePct: nextSuccessRate,
            },
            trust: {
              ...a.trust,
              overallScore: recalc.overallScore,
              tier: recalc.tier,
              slaReliability: recalc.breakdown.rawLatencyScore,
              schemaCompliance: nextValidationScore,
              validationScore: nextValidationScore,
              formulaBreakdown: recalc.breakdown,
              lastAuditedAt: 'Just now (Live Runtime)',
            },
          };
        });

        const auditEvent: TrustAuditEvent = {
          id: `evt-exec-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          agentId: target.id,
          agentName: target.name,
          timestamp: 'Just now',
          eventType: 'capability_exchange',
          summary: `Live invocation (${latencyMs}ms, ${
            success ? 'Success' : 'Failed'
          }) -> Automated Trust recalculated to ${recalc.overallScore}/100 (40% Success, 20% Latency, 20% Uptime, 20% Validation).`,
          scoreDelta: delta >= 0 ? Math.max(0.2, delta) : delta,
          verifierDid: 'did:web:runtime.agentsphere.network',
        };

        set({
          agents: updatedAgents,
          trustEvents: [auditEvent, ...state.trustEvents.slice(0, 49)],
          runtimeMetrics: agentRuntime.getMetricsSnapshot(),
        });
      },

      addPlaygroundHistory: (entry) =>
        set((state) => ({
          playgroundHistory: [entry, ...state.playgroundHistory].slice(0, 30),
        })),

      saveWorkflow: (workflow) =>
        set((state) => {
          const exists = state.workflows.some((w) => w.id === workflow.id);
          const nextWorkflows = exists
            ? state.workflows.map((w) => (w.id === workflow.id ? workflow : w))
            : [workflow, ...state.workflows];
          return { workflows: nextWorkflows };
        }),

      recordWorkflowExecution: (report) =>
        set((state) => {
          const evt: TrustAuditEvent = {
            id: `evt-wf-${Date.now()}`,
            agentId: report.steps[1]?.agentId || state.agents[0]?.id || 'mesh',
            agentName: report.workflowName,
            timestamp: 'Just now',
            eventType: 'workflow_executed',
            summary: `Executed multi-agent workflow "${report.workflowName}" (${report.steps.length} nodes) in ${report.totalDurationMs}ms.`,
            scoreDelta: 1.5,
            verifierDid: 'did:web:orchestrator.agentsphere.network',
          };
          return {
            workflowExecutions: [report, ...state.workflowExecutions].slice(
              0,
              25
            ),
            trustEvents: [evt, ...state.trustEvents.slice(0, 49)],
            runtimeMetrics: agentRuntime.getMetricsSnapshot(),
          };
        }),

      addCryptoIdentity: (identity) =>
        set((state) => ({
          cryptoIdentities: [identity, ...state.cryptoIdentities],
        })),

      addSignedMessage: (record) =>
        set((state) => {
          const evt: TrustAuditEvent = {
            id: `evt-sig-${Date.now()}`,
            agentId: record.identityId,
            agentName: record.signerDid,
            timestamp: 'Just now',
            eventType: 'webcrypto_signature',
            summary: `Generated WebCrypto ECDSA P-256 signature (${record.fingerprint.slice(
              0,
              22
            )}...).`,
            scoreDelta: 0.6,
            verifierDid: record.signerDid,
          };
          return {
            signedMessages: [record, ...state.signedMessages].slice(0, 25),
            trustEvents: [evt, ...state.trustEvents.slice(0, 49)],
          };
        }),

      endorseAgentTrust: (agentId) => {
        const target = get().agents.find((a) => a.id === agentId);
        if (!target) return;

        const nextValidation = Math.min(100, target.trust.validationScore + 2);
        const nextSuccess = Math.min(
          100,
          Number((target.telemetry.successRatePct + 0.2).toFixed(2))
        );
        const nextLatency = Math.max(12, target.telemetry.avgLatencyMs - 3);

        const recalc = trustScoreEngine.calculateTrustScore({
          successRatePct: nextSuccess,
          avgLatencyMs: nextLatency,
          uptimePct: target.telemetry.uptimePct,
          validationScore: nextValidation,
        });

        const updatedAgents = get().agents.map((agent) => {
          if (agent.id !== agentId) return agent;
          return {
            ...agent,
            telemetry: {
              ...agent.telemetry,
              successRatePct: nextSuccess,
              avgLatencyMs: nextLatency,
            },
            trust: {
              ...agent.trust,
              overallScore: recalc.overallScore,
              tier: recalc.tier,
              peerEndorsements: agent.trust.peerEndorsements + 1,
              validationScore: nextValidation,
              formulaBreakdown: recalc.breakdown,
              lastAuditedAt: 'Just now',
            },
          };
        });

        const endorsementEvent: TrustAuditEvent = {
          id: `evt-${Date.now()}`,
          agentId: target.id,
          agentName: target.name,
          timestamp: 'Just now',
          eventType: 'endorsement',
          summary: `Peer cryptographic endorsement & live probe verified for ${target.handle} (Trust Score: ${recalc.overallScore}/100).`,
          scoreDelta: 1.0,
          verifierDid: 'did:web:console.agentsphere.network:operator',
        };

        set((state) => ({
          agents: updatedAgents,
          trustEvents: [endorsementEvent, ...state.trustEvents],
          runtimeMetrics: agentRuntime.getMetricsSnapshot(),
        }));
      },

      triggerAgentHandshake: (sourceId, targetId) => {
        if (sourceId === targetId) return;
        const state = get();
        const source = state.agents.find((a) => a.id === sourceId);
        const target = state.agents.find((a) => a.id === targetId);
        if (!source || !target) return;

        void agentRuntime.handshake(source, target).then((hs) => {
          get().recordAgentExecutionMetrics(
            target.id,
            hs.latencyMs,
            hs.verified
          );
        });

        const existingConn = state.connections.find(
          (c) =>
            (c.sourceAgentId === sourceId && c.targetAgentId === targetId) ||
            (c.sourceAgentId === targetId && c.targetAgentId === sourceId)
        );

        const capabilitySlug =
          target.capabilities[0]?.slug || 'mesh.capability_exchange';

        let nextConnections: AgentConnection[];
        if (existingConn) {
          nextConnections = state.connections.map((c) =>
            c.id === existingConn.id
              ? {
                  ...c,
                  messagesPerMin: c.messagesPerMin + 25,
                  status: 'active',
                  lastPayloadSummary: `Live A2A handshake (${capabilitySlug}) from ${source.handle} -> ${target.handle}`,
                }
              : c
          );
        } else {
          const createdConn: AgentConnection = {
            id: `conn-${Date.now()}`,
            sourceAgentId: source.id,
            targetAgentId: target.id,
            capabilitySlug,
            protocol: source.protocol,
            messagesPerMin: 60,
            latencyMs: 28,
            trustWeight: 0.94,
            status: 'active',
            lastPayloadSummary: `Established new A2A channel (${capabilitySlug}) between ${source.handle} and ${target.handle}`,
          };
          nextConnections = [createdConn, ...state.connections];
        }

        set({
          connections: nextConnections,
          runtimeMetrics: agentRuntime.getMetricsSnapshot(),
        });
      },

      /**
       * FEATURE 6: Provisions the 4 Judge Demo Mode Agents
       * (Career Agent, Resume Agent, Learning Agent, Interview Agent)
       * and builds their end-to-end connected workflow.
       */
      provisionJudgeDemoAgents: () => {
        const demoSpecs: Array<{
          id: string;
          name: string;
          domain: string;
          category: CapabilityCategory;
          capName: string;
          capSlug: string;
          desc: string;
          gradient: string;
          coords: { x: number; y: number };
        }> = [
          {
            id: 'agent-demo-career',
            name: 'Career Agent',
            domain: 'career.navigator.ai',
            category: 'Knowledge',
            capName: 'Role & Market Intelligence Synthesis',
            capSlug: 'career.role_alignment',
            desc: 'Analyzes global engineering demand, compensation bands, and role competency graphs.',
            gradient: 'from-indigo-500 to-cyan-400',
            coords: { x: 160, y: 240 },
          },
          {
            id: 'agent-demo-resume',
            name: 'Resume Agent',
            domain: 'resume.synthesizer.io',
            category: 'Data Synthesis',
            capName: 'ATS Impact & Skill Graph Optimizer',
            capSlug: 'resume.optimize_profile',
            desc: 'Transforms candidate experience into high-signal technical achievements tailored to target roles.',
            gradient: 'from-cyan-500 to-emerald-400',
            coords: { x: 350, y: 120 },
          },
          {
            id: 'agent-demo-learning',
            name: 'Learning Agent',
            domain: 'academy.upskill.org',
            category: 'Orchestration',
            capName: 'Adaptive Curriculum & Sprint Builder',
            capSlug: 'learning.curriculum_gen',
            desc: 'Generates targeted mastery sprints and verifiable credentials to close skill gaps.',
            gradient: 'from-amber-500 to-orange-400',
            coords: { x: 540, y: 120 },
          },
          {
            id: 'agent-demo-interview',
            name: 'Interview Agent',
            domain: 'mock.interviewer.dev',
            category: 'Security',
            capName: 'Autonomous Technical Interview Evaluator',
            capSlug: 'interview.evaluate_readiness',
            desc: 'Conducts live architecture evaluations and issues cryptographic hiring readiness attestations.',
            gradient: 'from-fuchsia-500 to-indigo-500',
            coords: { x: 740, y: 240 },
          },
        ];

        const currentAgents = get().agents;
        const createdDemoAgents: AgentNode[] = demoSpecs.map((spec, idx) => {
          const calc = trustScoreEngine.calculateTrustScore({
            successRatePct: 99.8,
            avgLatencyMs: 24 + idx * 5,
            uptimePct: 99.99,
            validationScore: 100,
          });

          return {
            id: spec.id,
            did: `did:web:${spec.domain}:autonomous`,
            name: spec.name,
            handle: `@${spec.name.toLowerCase().replace(/\s+/g, '.')}`,
            domain: spec.domain,
            endpoint: `https://${spec.domain}/api/v1/a2a`,
            provider: 'AgentSphere Career Mesh Suite',
            avatarGradient: spec.gradient,
            description: spec.desc,
            version: '2.1.0',
            protocol: 'A2A-v1.4',
            manifestUrl: `https://${spec.domain}/.well-known/agent.json`,
            status: 'online',
            primaryCategory: spec.category,
            capabilities: [
              {
                id: `cap-${spec.id}`,
                name: spec.capName,
                slug: spec.capSlug,
                category: spec.category,
                description: spec.desc,
                inputSchema:
                  '{\n  "candidateHandle": "@alex.dev",\n  "targetTrack": "Agentic AI Architect"\n}',
                outputSchema:
                  '{ "status": "VERIFIED", "synthesis": "object", "proof": "hex" }',
                avgLatencyMs: 24 + idx * 5,
                costPerCall: '$0.001 / exec',
                verified: true,
              },
            ],
            trust: {
              overallScore: calc.overallScore,
              tier: calc.tier,
              cryptographicIdentity: 100,
              slaReliability: calc.breakdown.rawLatencyScore,
              peerEndorsements: 310 + idx * 45,
              schemaCompliance: 100,
              securityAuditScore: 98,
              validationStatus: 'valid',
              validationScore: 100,
              formulaBreakdown: calc.breakdown,
              lastAuditedAt: 'Just now (Demo Mode)',
              attestationHash: `0xdemo${idx + 1}...99fa`,
            },
            telemetry: {
              totalInteractions: 194000 + idx * 31000,
              successRatePct: 99.8,
              avgLatencyMs: 24 + idx * 5,
              uptimePct: 99.99,
              activePeers: 54,
            },
            registeredAt: new Date().toISOString().split('T')[0],
            tags: ['Judge-Demo-Suite', spec.category, 'A2A-Chained'],
            coordinates: spec.coords,
          };
        });

        // Merge without duplicating IDs
        const nonDemoAgents = currentAgents.filter(
          (a) => !a.id.startsWith('agent-demo-')
        );
        const mergedAgents = [...createdDemoAgents, ...nonDemoAgents];

        const demoConnections: AgentConnection[] = [
          {
            id: 'conn-demo-1',
            sourceAgentId: 'agent-demo-career',
            targetAgentId: 'agent-demo-resume',
            capabilitySlug: 'resume.optimize_profile',
            protocol: 'A2A-v1.4',
            messagesPerMin: 180,
            latencyMs: 22,
            trustWeight: 0.99,
            status: 'active',
            lastPayloadSummary:
              'Piped Principal Agentic Architect role graph into Resume Agent',
          },
          {
            id: 'conn-demo-2',
            sourceAgentId: 'agent-demo-resume',
            targetAgentId: 'agent-demo-learning',
            capabilitySlug: 'learning.curriculum_gen',
            protocol: 'A2A-v1.4',
            messagesPerMin: 165,
            latencyMs: 27,
            trustWeight: 0.99,
            status: 'active',
            lastPayloadSummary:
              'Piped optimized skill delta into Learning Agent sprint planner',
          },
          {
            id: 'conn-demo-3',
            sourceAgentId: 'agent-demo-learning',
            targetAgentId: 'agent-demo-interview',
            capabilitySlug: 'interview.evaluate_readiness',
            protocol: 'A2A-v1.4',
            messagesPerMin: 150,
            latencyMs: 31,
            trustWeight: 0.99,
            status: 'active',
            lastPayloadSummary:
              'Piped mastery credentials into Interview Agent simulator',
          },
        ];

        const demoWorkflow: SavedWorkflow = {
          id: 'wf-judge-career-demo',
          name: 'Autonomous Career Mesh (Career → Resume → Learning → Interview)',
          description:
            'Flagship 4-agent hackathon demonstration pipeline: discovers career trajectories, optimizes resume impact, builds a learning sprint, and conducts a technical readiness evaluation.',
          createdAt: new Date().toISOString().split('T')[0],
          nodes: [
            {
              id: 'demo-input',
              type: 'inputNode',
              position: { x: 30, y: 160 },
              data: {
                label: 'Candidate Profile Input',
                kind: 'inputNode',
                initialPayloadJson:
                  '{\n  "candidate": "Alex Rivera",\n  "targetRole": "Principal Agentic Systems Architect",\n  "skills": ["TypeScript", "React", "Distributed Systems"]\n}',
                executionStatus: 'idle',
              },
            },
            {
              id: 'demo-node-career',
              type: 'agentNode',
              position: { x: 280, y: 60 },
              data: {
                label: '1. Career Agent',
                kind: 'agentNode',
                agentId: 'agent-demo-career',
                agentName: 'Career Agent',
                agentDomain: 'career.navigator.ai',
                capabilitySlug: 'career.role_alignment',
                trustScore: 99,
                executionStatus: 'idle',
              },
            },
            {
              id: 'demo-node-resume',
              type: 'agentNode',
              position: { x: 560, y: 60 },
              data: {
                label: '2. Resume Agent',
                kind: 'agentNode',
                agentId: 'agent-demo-resume',
                agentName: 'Resume Agent',
                agentDomain: 'resume.synthesizer.io',
                capabilitySlug: 'resume.optimize_profile',
                trustScore: 99,
                executionStatus: 'idle',
              },
            },
            {
              id: 'demo-node-learning',
              type: 'agentNode',
              position: { x: 840, y: 60 },
              data: {
                label: '3. Learning Agent',
                kind: 'agentNode',
                agentId: 'agent-demo-learning',
                agentName: 'Learning Agent',
                agentDomain: 'academy.upskill.org',
                capabilitySlug: 'learning.curriculum_gen',
                trustScore: 99,
                executionStatus: 'idle',
              },
            },
            {
              id: 'demo-node-interview',
              type: 'agentNode',
              position: { x: 1120, y: 60 },
              data: {
                label: '4. Interview Agent',
                kind: 'agentNode',
                agentId: 'agent-demo-interview',
                agentName: 'Interview Agent',
                agentDomain: 'mock.interviewer.dev',
                capabilitySlug: 'interview.evaluate_readiness',
                trustScore: 99,
                executionStatus: 'idle',
              },
            },
            {
              id: 'demo-output',
              type: 'outputNode',
              position: { x: 1400, y: 160 },
              data: {
                label: 'Verified Career Offer Package',
                kind: 'outputNode',
                executionStatus: 'idle',
              },
            },
          ],
          edges: [
            {
              id: 'e-d-1',
              source: 'demo-input',
              target: 'demo-node-career',
              animated: true,
            },
            {
              id: 'e-d-2',
              source: 'demo-node-career',
              target: 'demo-node-resume',
              animated: true,
            },
            {
              id: 'e-d-3',
              source: 'demo-node-resume',
              target: 'demo-node-learning',
              animated: true,
            },
            {
              id: 'e-d-4',
              source: 'demo-node-learning',
              target: 'demo-node-interview',
              animated: true,
            },
            {
              id: 'e-d-5',
              source: 'demo-node-interview',
              target: 'demo-output',
              animated: true,
            },
          ],
        };

        set((state) => ({
          agents: mergedAgents,
          connections: [
            ...demoConnections,
            ...state.connections.filter((c) => !c.id.startsWith('conn-demo-')),
          ],
          workflows: [
            demoWorkflow,
            ...state.workflows.filter((w) => w.id !== demoWorkflow.id),
          ],
        }));

        return { demoAgents: createdDemoAgents, demoWorkflow };
      },

      resetStorageToDefaults: () => {
        const freshMetrics = agentRuntime.resetMetrics();
        set({
          agents: INITIAL_AGENTS,
          connections: INITIAL_CONNECTIONS,
          trustEvents: INITIAL_TRUST_EVENTS,
          workflows: DEFAULT_WORKFLOWS,
          workflowExecutions: [],
          playgroundHistory: [],
          importedManifests: [],
          cryptoIdentities: [],
          signedMessages: [],
          selectedAgentId: INITIAL_AGENTS[0].id,
          runtimeMetrics: freshMetrics,
        });
      },
    }),
    {
      name: 'agentsphere-open-web-storage-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        agents: state.agents,
        connections: state.connections,
        trustEvents: state.trustEvents,
        workflows: state.workflows,
        workflowExecutions: state.workflowExecutions,
        playgroundHistory: state.playgroundHistory,
        importedManifests: state.importedManifests,
        cryptoIdentities: state.cryptoIdentities,
        signedMessages: state.signedMessages,
        selectedAgentId: state.selectedAgentId,
        runtimeMetrics: state.runtimeMetrics,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.runtimeMetrics) {
          agentRuntime.hydrateMetrics(state.runtimeMetrics);
        }
      },
    }
  )
);
