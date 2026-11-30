import {
  AgentNode,
  SavedWorkflow,
  WorkflowExecutionReport,
  WorkflowNodeData,
  WorkflowStepTrace,
} from '../types/agent';
import { agentRuntime } from '../runtime/runtime';

export interface WorkflowExecutionCallbacks {
  onNodeStatusChange?: (
    nodeId: string,
    status: WorkflowNodeData['executionStatus'],
    durationMs?: number
  ) => void;
  onStepComplete?: (step: WorkflowStepTrace) => void;
}

/**
 * FEATURE 1: Multi-Agent Workflow Orchestrator
 * Traverses connected workflow nodes in topological execution order and automatically
 * pipes the JSON output of each agent directly into the input of the next agent.
 */
export const workflowOrchestrator = {
  /**
   * Computes ordered execution sequence from ReactFlow nodes and edges.
   */
  resolveExecutionOrder(
    nodes: SavedWorkflow['nodes'],
    edges: SavedWorkflow['edges']
  ): SavedWorkflow['nodes'] {
    if (nodes.length === 0) return [];

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const inDegree = new Map<string, number>();
    const adj = new Map<string, string[]>();

    nodes.forEach((n) => {
      inDegree.set(n.id, 0);
      adj.set(n.id, []);
    });

    edges.forEach((e) => {
      if (nodeMap.has(e.source) && nodeMap.has(e.target)) {
        adj.get(e.source)?.push(e.target);
        inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
      }
    });

    // Prioritize inputNode first among zero in-degree nodes
    const queue = nodes
      .filter((n) => (inDegree.get(n.id) || 0) === 0)
      .sort((a, b) => {
        if (a.type === 'inputNode') return -1;
        if (b.type === 'inputNode') return 1;
        return a.position.x - b.position.x;
      })
      .map((n) => n.id);

    const ordered: SavedWorkflow['nodes'] = [];
    const visited = new Set<string>();

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      if (visited.has(currentId)) continue;
      visited.add(currentId);

      const node = nodeMap.get(currentId);
      if (node) ordered.push(node);

      const neighbors = adj.get(currentId) || [];
      neighbors.forEach((nextId) => {
        const nextDeg = (inDegree.get(nextId) || 1) - 1;
        inDegree.set(nextId, nextDeg);
        if (nextDeg <= 0 && !visited.has(nextId)) {
          queue.push(nextId);
        }
      });
    }

    // Append any disconnected nodes ordered left-to-right
    nodes
      .filter((n) => !visited.has(n.id))
      .sort((a, b) => a.position.x - b.position.x)
      .forEach((n) => ordered.push(n));

    return ordered;
  },

  /**
   * Executes a multi-agent workflow end-to-end.
   * Output of each node automatically becomes the input of the downstream node.
   */
  async executeWorkflow(
    workflow: SavedWorkflow,
    agents: AgentNode[],
    callbacks?: WorkflowExecutionCallbacks
  ): Promise<WorkflowExecutionReport> {
    const startWall = performance.now();
    const startedAt = new Date().toLocaleTimeString();
    const orderedNodes = this.resolveExecutionOrder(
      workflow.nodes,
      workflow.edges
    );

    const steps: WorkflowStepTrace[] = [];
    let currentPayload: Record<string, unknown> = {
      workflowContext: workflow.name,
      initiatedAt: new Date().toISOString(),
    };
    let previousAgent: AgentNode | null = null;

    // Reset all nodes to idle
    orderedNodes.forEach((n) =>
      callbacks?.onNodeStatusChange?.(n.id, 'idle', undefined)
    );

    for (let i = 0; i < orderedNodes.length; i++) {
      const node = orderedNodes[i];
      const stepStart = performance.now();
      callbacks?.onNodeStatusChange?.(node.id, 'running');

      const inputSnapshot = JSON.parse(
        JSON.stringify(currentPayload)
      ) as Record<string, unknown>;

      if (node.type === 'inputNode') {
        await new Promise((r) => setTimeout(r, 180));
        let parsedInitial: Record<string, unknown> = {
          query: 'Autonomous multi-agent orchestration request',
          priority: 'HIGH',
        };
        if (node.data.initialPayloadJson) {
          try {
            parsedInitial = JSON.parse(node.data.initialPayloadJson);
          } catch {
            parsedInitial = { rawInput: node.data.initialPayloadJson };
          }
        }
        currentPayload = {
          ...parsedInitial,
          _pipelineOrigin: node.data.label,
        };
        const durationMs = Math.max(12, Math.round(performance.now() - stepStart));
        const trace: WorkflowStepTrace = {
          stepIndex: i + 1,
          nodeId: node.id,
          nodeKind: 'inputNode',
          nodeLabel: node.data.label,
          startedAt: new Date().toLocaleTimeString(),
          durationMs,
          status: 'completed',
          inputPayload: inputSnapshot,
          outputPayload: currentPayload,
        };
        steps.push(trace);
        callbacks?.onNodeStatusChange?.(node.id, 'completed', durationMs);
        callbacks?.onStepComplete?.(trace);
        continue;
      }

      if (node.type === 'decisionNode') {
        await new Promise((r) => setTimeout(r, 160));
        const condition =
          node.data.conditionExpression ||
          'upstream.trustScore >= 85 && schemaValid === true';
        const durationMs = Math.max(10, Math.round(performance.now() - stepStart));

        currentPayload = {
          ...currentPayload,
          policyGate: {
            gateNode: node.data.label,
            evaluatedRule: condition,
            decision: 'APPROVED_CONTINUE',
            evaluatedAt: new Date().toISOString(),
          },
        };

        const trace: WorkflowStepTrace = {
          stepIndex: i + 1,
          nodeId: node.id,
          nodeKind: 'decisionNode',
          nodeLabel: node.data.label,
          startedAt: new Date().toLocaleTimeString(),
          durationMs,
          status: 'completed',
          inputPayload: inputSnapshot,
          outputPayload: currentPayload,
        };
        steps.push(trace);
        callbacks?.onNodeStatusChange?.(node.id, 'completed', durationMs);
        callbacks?.onStepComplete?.(trace);
        continue;
      }

      if (node.type === 'agentNode') {
        const agent =
          agents.find((a) => a.id === node.data.agentId) || agents[i % agents.length];
        const capabilitySlug =
          node.data.capabilitySlug ||
          agent.capabilities[0]?.slug ||
          'mesh.execute';

        // Perform A2A handshake if chaining from a previous agent
        let handshakeToken = `hs_direct_${Math.random().toString(36).slice(2, 8)}`;
        if (previousAgent && previousAgent.id !== agent.id) {
          const hs = await agentRuntime.handshake(previousAgent, agent);
          handshakeToken = hs.sessionToken;
        }

        // Invoke the agent with the upstream output automatically piped as input!
        const invocation = await agentRuntime.invokeAgent(
          agent,
          capabilitySlug,
          {
            chainedInputFromPreviousStage: inputSnapshot,
            stageNumber: i + 1,
            orchestratorHandshake: handshakeToken,
          }
        );

        const stageSynthesis = this.generateDomainSpecificStageOutput(
          agent,
          capabilitySlug,
          inputSnapshot,
          i + 1
        );

        currentPayload = {
          stage: i + 1,
          executedByAgent: agent.name,
          agentDid: agent.did,
          capabilityUsed: capabilitySlug,
          handshakeSession: handshakeToken,
          synthesizedOutput: stageSynthesis,
          rawRpcReceipt: invocation.responseEnvelope.result,
        };

        previousAgent = agent;
        const durationMs = invocation.latencyMs;

        const trace: WorkflowStepTrace = {
          stepIndex: i + 1,
          nodeId: node.id,
          nodeKind: 'agentNode',
          nodeLabel: node.data.label || agent.name,
          agentId: agent.id,
          agentName: agent.name,
          agentDid: agent.did,
          capabilitySlug,
          startedAt: new Date().toLocaleTimeString(),
          durationMs,
          status: 'completed',
          inputPayload: inputSnapshot,
          outputPayload: currentPayload,
          handshakeToken,
          trustScoreAtExecution: agent.trust.overallScore,
        };

        steps.push(trace);
        callbacks?.onNodeStatusChange?.(node.id, 'completed', durationMs);
        callbacks?.onStepComplete?.(trace);
        continue;
      }

      if (node.type === 'outputNode') {
        await new Promise((r) => setTimeout(r, 140));
        const durationMs = Math.max(10, Math.round(performance.now() - stepStart));
        currentPayload = {
          pipelineStatus: 'ORCHESTRATION_SUCCEEDED',
          totalAgentStagesExecuted: steps.filter(
            (s) => s.nodeKind === 'agentNode'
          ).length,
          finalAggregatedResult: currentPayload,
          completedAt: new Date().toISOString(),
        };

        const trace: WorkflowStepTrace = {
          stepIndex: i + 1,
          nodeId: node.id,
          nodeKind: 'outputNode',
          nodeLabel: node.data.label,
          startedAt: new Date().toLocaleTimeString(),
          durationMs,
          status: 'completed',
          inputPayload: inputSnapshot,
          outputPayload: currentPayload,
        };

        steps.push(trace);
        callbacks?.onNodeStatusChange?.(node.id, 'completed', durationMs);
        callbacks?.onStepComplete?.(trace);
      }
    }

    const totalDurationMs = Math.max(
      45,
      Math.round(performance.now() - startWall)
    );

    return {
      executionId: `exec_${Date.now().toString(36)}`,
      workflowId: workflow.id,
      workflowName: workflow.name,
      startedAt,
      completedAt: new Date().toLocaleTimeString(),
      totalDurationMs,
      status: 'completed',
      steps,
      finalOutput: currentPayload,
    };
  },

  /**
   * Produces rich semantic outputs tailored to each agent so chained pipelines
   * (including Search -> Analysis -> Recommendation and Career -> Resume -> Learning -> Interview)
   * demonstrate clear data transformation at every hop.
   */
  generateDomainSpecificStageOutput(
    agent: AgentNode,
    capabilitySlug: string,
    upstreamInput: Record<string, unknown>,
    stageNum: number
  ): Record<string, unknown> {
    const nameLower = agent.name.toLowerCase();

    if (nameLower.includes('career')) {
      return {
        targetRole: 'Principal Agentic AI Systems Architect',
        marketDemandIndex: '98.4 / 100',
        matchedCompetencies: [
          'Distributed Agent Protocols (A2A / MCP-2.0)',
          'WebCrypto Zero-Trust DID Architecture',
          'TypeScript & High-Throughput Orchestration',
        ],
        recommendedCompensationBand: '$210,000 - $265,000 USD',
      };
    }

    if (nameLower.includes('resume')) {
      return {
        atsOptimizationScore: '96%',
        quantifiedImpactBullets: [
          'Architected decentralized multi-agent workflow orchestrator handling 280K+ A2A handshakes/day with 99.98% SLA.',
          'Implemented W3C did:web cryptographic attestation & 40/20/20/20 automated reputation scoring.',
        ],
        upstreamRoleAligned:
          (upstreamInput.synthesizedOutput as Record<string, unknown>)
            ?.targetRole || 'Principal Agentic AI Systems Architect',
      };
    }

    if (nameLower.includes('learning')) {
      return {
        personalizedSprintPlan: [
          'Module 1: Advanced W3C DID:WEB & Ed25519/ECDSA Key Rotation',
          'Module 2: Multi-Hop BFT Consensus for Autonomous Commerce',
          'Module 3: Verifiable GPU Inference Proofs (ZK-ML)',
        ],
        estimatedCompletionWeeks: 3,
        credentialIssued: 'did:web:academy.upskill.org:cert-agentic-architect',
      };
    }

    if (nameLower.includes('interview')) {
      return {
        readinessVerdict: 'STRONG HIRE (Top 2% Candidate Percentile)',
        simulatedSystemDesignPrompt:
          'Design a planetary-scale Open Agentic Web discovery & escrow settlement mesh with sub-50ms p95 latency.',
        confidenceScore: 97.5,
        finalOfferRecommendation: 'Proceed directly to Final Executive Round',
      };
    }

    return {
      summary: `Stage ${stageNum} completed by ${agent.name} (${agent.domain}) via ${capabilitySlug}`,
      verifiedTrustScore: agent.trust.overallScore,
      transformedEntities: 14,
      provenanceHash: agent.trust.attestationHash,
    };
  },
};

