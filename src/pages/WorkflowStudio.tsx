import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  Edge,
  Node,
} from 'reactflow';
import 'reactflow/dist/style.css';
import {
  Workflow,
  Play,
  Plus,
  Save,
  Trash2,
  CheckCircle2,
  Clock,
  ArrowRight,
  Cpu,
  GitBranch,
  Flag,
  Sparkles,
  RefreshCw,
  Sliders,
  FilePlus2,
} from 'lucide-react';
import { useAgentStore } from '../store/useAgentStore';
import {
  SavedWorkflow,
  WorkflowExecutionReport,
  WorkflowNodeData,
  WorkflowNodeKind,
  WorkflowStepTrace,
} from '../types/agent';
import { workflowOrchestrator } from '../services/workflowOrchestrator';
import { WORKFLOW_NODE_TYPES } from '../components/workflow/WorkflowNodes';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/cards/Card';
import { Badge } from '../components/ui/Badge';

export const WorkflowStudio: React.FC = () => {
  const {
    agents,
    workflows,
    workflowExecutions,
    saveWorkflow,
    recordWorkflowExecution,
    recordAgentExecutionMetrics,
    setDemoModalOpen,
  } = useAgentStore();

  const activeTemplate = workflows[0];

  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>(
    activeTemplate?.id || ''
  );
  const [workflowName, setWorkflowName] = useState(
    activeTemplate?.name || 'Multi-Agent Autonomous Pipeline'
  );
  const [nodes, setNodes, onNodesChange] = useNodesState<WorkflowNodeData>(
    activeTemplate?.nodes || []
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    activeTemplate?.edges || []
  );

  const [selectedAgentToAdd, setSelectedAgentToAdd] = useState<string>(
    agents[0]?.id || ''
  );
  const [isExecuting, setIsExecuting] = useState(false);
  const [liveSteps, setLiveSteps] = useState<WorkflowStepTrace[]>([]);
  const [latestReport, setLatestReport] =
    useState<WorkflowExecutionReport | null>(workflowExecutions[0] || null);
  const [selectedStepIndex, setSelectedStepIndex] = useState<number>(0);
  const [savedNotice, setSavedNotice] = useState(false);

  // Sync if Judge Demo Mode provisions the 4-Agent Career Demo workflow at workflows[0]
  useEffect(() => {
    if (workflows[0] && workflows[0].id !== selectedWorkflowId) {
      const topWf = workflows[0];
      setSelectedWorkflowId(topWf.id);
      setWorkflowName(topWf.name);
      setNodes(topWf.nodes);
      setEdges(topWf.edges);
    }
  }, [workflows]);

  useEffect(() => {
    if (workflowExecutions[0]) {
      setLatestReport(workflowExecutions[0]);
    }
  }, [workflowExecutions]);

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            id: `edge-${Date.now()}`,
            animated: true,
          },
          eds
        )
      );
    },
    [setEdges]
  );

  // Currently selected canvas node for live property editing
  const selectedCanvasNode = nodes.find((n) => n.selected) || null;

  const updateSelectedNodeData = (patch: Partial<WorkflowNodeData>) => {
    if (!selectedCanvasNode) return;
    setNodes((nds) =>
      nds.map((n) =>
        n.id === selectedCanvasNode.id
          ? { ...n, data: { ...n.data, ...patch } }
          : n
      )
    );
  };

  const handleAddNode = (kind: WorkflowNodeKind) => {
    const offset = nodes.length * 45;
    const id = `node-${kind}-${Date.now()}`;

    if (kind === 'agentNode') {
      const agent =
        agents.find((a) => a.id === selectedAgentToAdd) || agents[0];
      const newNode: Node<WorkflowNodeData> = {
        id,
        type: 'agentNode',
        position: { x: 280 + (offset % 400), y: 120 + (offset % 200) },
        data: {
          label: agent.name,
          kind: 'agentNode',
          agentId: agent.id,
          agentName: agent.name,
          agentDomain: agent.domain,
          capabilitySlug: agent.capabilities[0]?.slug || 'a2a.invoke',
          trustScore: agent.trust.overallScore,
          executionStatus: 'idle',
        },
      };
      setNodes((nds) => [...nds, newNode]);
      return;
    }

    if (kind === 'inputNode') {
      setNodes((nds) => [
        ...nds,
        {
          id,
          type: 'inputNode',
          position: { x: 60, y: 180 },
          data: {
            label: 'Trigger Input Node',
            kind: 'inputNode',
            initialPayloadJson:
              '{ "query": "Synthesize & verify autonomous task" }',
            executionStatus: 'idle',
          },
        },
      ]);
      return;
    }

    if (kind === 'decisionNode') {
      setNodes((nds) => [
        ...nds,
        {
          id,
          type: 'decisionNode',
          position: { x: 520, y: 240 },
          data: {
            label: 'Policy & Trust Gate',
            kind: 'decisionNode',
            conditionExpression: 'trustScore >= 88 && schemaValid === true',
            executionStatus: 'idle',
          },
        },
      ]);
      return;
    }

    setNodes((nds) => [
      ...nds,
      {
        id,
        type: 'outputNode',
        position: { x: 980, y: 180 },
        data: {
          label: 'Aggregated Output Sink',
          kind: 'outputNode',
          executionStatus: 'idle',
        },
      },
    ]);
  };

  const handleDeleteSelected = () => {
    setNodes((nds) => nds.filter((n) => !n.selected));
    setEdges((eds) => eds.filter((e) => !e.selected));
  };

  const handleNewBlankPipeline = () => {
    const firstAgent = agents[0];
    const secondAgent = agents[1] || agents[0];
    setWorkflowName('Custom Autonomous Pipeline');
    setNodes([
      {
        id: 'blank-in',
        type: 'inputNode',
        position: { x: 50, y: 160 },
        data: {
          label: 'Pipeline Input Trigger',
          kind: 'inputNode',
          initialPayloadJson: '{\n  "task": "Execute chained agent workflow"\n}',
          executionStatus: 'idle',
        },
      },
      {
        id: 'blank-agent-1',
        type: 'agentNode',
        position: { x: 350, y: 145 },
        data: {
          label: firstAgent.name,
          kind: 'agentNode',
          agentId: firstAgent.id,
          agentName: firstAgent.name,
          agentDomain: firstAgent.domain,
          capabilitySlug: firstAgent.capabilities[0]?.slug || 'a2a.invoke',
          trustScore: firstAgent.trust.overallScore,
          executionStatus: 'idle',
        },
      },
      {
        id: 'blank-agent-2',
        type: 'agentNode',
        position: { x: 680, y: 145 },
        data: {
          label: secondAgent.name,
          kind: 'agentNode',
          agentId: secondAgent.id,
          agentName: secondAgent.name,
          agentDomain: secondAgent.domain,
          capabilitySlug: secondAgent.capabilities[0]?.slug || 'a2a.invoke',
          trustScore: secondAgent.trust.overallScore,
          executionStatus: 'idle',
        },
      },
      {
        id: 'blank-out',
        type: 'outputNode',
        position: { x: 1010, y: 160 },
        data: {
          label: 'Final Pipeline Output',
          kind: 'outputNode',
          executionStatus: 'idle',
        },
      },
    ]);
    setEdges([
      {
        id: 'e-b-1',
        source: 'blank-in',
        target: 'blank-agent-1',
        animated: true,
      },
      {
        id: 'e-b-2',
        source: 'blank-agent-1',
        target: 'blank-agent-2',
        animated: true,
      },
      {
        id: 'e-b-3',
        source: 'blank-agent-2',
        target: 'blank-out',
        animated: true,
      },
    ]);
  };

  const handleLoadSavedWorkflow = (wf: SavedWorkflow) => {
    setSelectedWorkflowId(wf.id);
    setWorkflowName(wf.name);
    setNodes(wf.nodes);
    setEdges(wf.edges);
  };

  const handleSaveWorkflow = () => {
    const id = `wf-${workflowName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}`;
    const wf: SavedWorkflow = {
      id,
      name: workflowName,
      description: `Custom multi-agent pipeline with ${nodes.length} nodes and ${edges.length} connections.`,
      createdAt: new Date().toISOString().split('T')[0],
      nodes: nodes.map((n) => ({
        id: n.id,
        type: (n.type as WorkflowNodeKind) || 'agentNode',
        position: n.position,
        data: n.data,
      })),
      edges: edges.map((e: Edge) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        animated: true,
      })),
    };
    saveWorkflow(wf);
    setSelectedWorkflowId(id);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleExecuteWorkflow = async () => {
    if (nodes.length === 0 || isExecuting) return;
    setIsExecuting(true);
    setLiveSteps([]);
    setSelectedStepIndex(0);

    const currentWf: SavedWorkflow = {
      id: selectedWorkflowId || `wf-exec-${Date.now()}`,
      name: workflowName,
      description: 'Live Studio Execution',
      createdAt: new Date().toISOString(),
      nodes: nodes.map((n) => ({
        id: n.id,
        type: (n.type as WorkflowNodeKind) || 'agentNode',
        position: n.position,
        data: n.data,
      })),
      edges: edges.map((e: Edge) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        animated: true,
      })),
    };

    try {
      const report = await workflowOrchestrator.executeWorkflow(
        currentWf,
        agents,
        {
          onNodeStatusChange: (nodeId, status, durationMs) => {
            setNodes((nds) =>
              nds.map((n) =>
                n.id === nodeId
                  ? {
                      ...n,
                      data: {
                        ...n.data,
                        executionStatus: status,
                        lastDurationMs: durationMs ?? n.data.lastDurationMs,
                      },
                    }
                  : n
              )
            );
          },
          onStepComplete: (step) => {
            setLiveSteps((prev) => [...prev, step]);
            if (step.agentId) {
              recordAgentExecutionMetrics(
                step.agentId,
                step.durationMs,
                step.status === 'completed',
                100
              );
            }
          },
        }
      );

      setLatestReport(report);
      recordWorkflowExecution(report);
    } finally {
      setIsExecuting(false);
    }
  };

  const displayedSteps =
    liveSteps.length > 0 ? liveSteps : latestReport?.steps || [];
  const inspectedStep =
    displayedSteps[selectedStepIndex] || displayedSteps[0] || null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Multi-Agent Workflow Studio"
        subtitle="Visually orchestrate autonomous agent pipelines on an interactive ReactFlow canvas. The output of each agent is automatically piped into the input of the next connected agent."
        badgeText="FEATURE 1 & 2 • ReactFlow Orchestrator"
        icon={Workflow}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleNewBlankPipeline}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 transition-colors"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-cyan-400" />
              New Pipeline
            </button>

            <button
              type="button"
              onClick={() => setDemoModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Launch 4-Agent Career Demo
            </button>

            <button
              type="button"
              onClick={handleSaveWorkflow}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors"
            >
              <Save className="w-4 h-4 text-indigo-400" />
              {savedNotice ? 'Workflow Saved!' : 'Save Workflow'}
            </button>

            <button
              type="button"
              onClick={() => void handleExecuteWorkflow()}
              disabled={isExecuting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-50 text-white shadow-lg shadow-indigo-500/25 transition-all"
            >
              {isExecuting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Executing Pipeline...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Execute Workflow
                </>
              )}
            </button>
          </div>
        }
      />

      {/* Workflow Builder Toolbar: Node Palette & Saved Workflows */}
      <Card className="p-4 sm:p-5 border-indigo-500/30">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                Active Pipeline Name
              </label>
              <input
                type="text"
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm font-semibold text-white w-72 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {workflows.length > 0 && (
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                  Load Saved Workflow ({workflows.length})
                </label>
                <select
                  value={selectedWorkflowId}
                  onChange={(e) => {
                    const wf = workflows.find((w) => w.id === e.target.value);
                    if (wf) handleLoadSavedWorkflow(wf);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200 font-medium"
                >
                  {workflows.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Add Nodes Palette */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedAgentToAdd}
              onChange={(e) => setSelectedAgentToAdd(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-indigo-200 font-mono"
            >
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.domain})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => handleAddNode('agentNode')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 transition-colors"
            >
              <Cpu className="w-3.5 h-3.5" />
              + Agent Node
            </button>

            <button
              type="button"
              onClick={() => handleAddNode('inputNode')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              + Input Node
            </button>

            <button
              type="button"
              onClick={() => handleAddNode('decisionNode')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition-colors"
            >
              <GitBranch className="w-3.5 h-3.5" />
              + Decision Node
            </button>

            <button
              type="button"
              onClick={() => handleAddNode('outputNode')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition-colors"
            >
              <Flag className="w-3.5 h-3.5" />
              + Output Node
            </button>

            <button
              type="button"
              onClick={handleDeleteSelected}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 transition-colors"
              title="Select any node or edge on the canvas and click to delete"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Selected
            </button>
          </div>
        </div>

        {/* Selected Node Live Property Editor */}
        {selectedCanvasNode && (
          <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center gap-4 text-xs animate-fadeIn">
            <span className="inline-flex items-center gap-1.5 font-bold text-indigo-300">
              <Sliders className="w-3.5 h-3.5" />
              Editing Selected Node ({selectedCanvasNode.data.kind}):
            </span>

            <div className="flex items-center gap-2">
              <span className="text-slate-400">Label:</span>
              <input
                type="text"
                value={selectedCanvasNode.data.label}
                onChange={(e) =>
                  updateSelectedNodeData({ label: e.target.value })
                }
                className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white"
              />
            </div>

            {selectedCanvasNode.type === 'agentNode' && (
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Bind Agent:</span>
                <select
                  value={selectedCanvasNode.data.agentId || ''}
                  onChange={(e) => {
                    const chosen = agents.find((a) => a.id === e.target.value);
                    if (chosen) {
                      updateSelectedNodeData({
                        agentId: chosen.id,
                        agentName: chosen.name,
                        agentDomain: chosen.domain,
                        capabilitySlug:
                          chosen.capabilities[0]?.slug || 'a2a.invoke',
                        trustScore: chosen.trust.overallScore,
                      });
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 font-mono"
                >
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.domain})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {selectedCanvasNode.type === 'inputNode' && (
              <div className="flex items-center gap-2 flex-1 min-w-[240px]">
                <span className="text-slate-400">Initial JSON:</span>
                <input
                  type="text"
                  value={selectedCanvasNode.data.initialPayloadJson || ''}
                  onChange={(e) =>
                    updateSelectedNodeData({
                      initialPayloadJson: e.target.value,
                    })
                  }
                  className="flex-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-cyan-200 font-mono"
                />
              </div>
            )}

            {selectedCanvasNode.type === 'decisionNode' && (
              <div className="flex items-center gap-2 flex-1 min-w-[240px]">
                <span className="text-slate-400">Rule:</span>
                <input
                  type="text"
                  value={selectedCanvasNode.data.conditionExpression || ''}
                  onChange={(e) =>
                    updateSelectedNodeData({
                      conditionExpression: e.target.value,
                    })
                  }
                  className="flex-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-amber-200 font-mono"
                />
              </div>
            )}
          </div>
        )}
      </Card>

      {/* ReactFlow Visual Drag-and-Drop Canvas */}
      <Card
        noPadding
        className="overflow-hidden border-slate-800 bg-[#050811] h-[480px] relative"
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={WORKFLOW_NODE_TYPES}
          fitView
          deleteKeyCode={['Backspace', 'Delete']}
        >
          <Background color="#1e293b" gap={24} size={1.5} />
          <Controls />
          <MiniMap
            nodeColor={(n) => {
              if (n.type === 'inputNode') return '#06b6d4';
              if (n.type === 'decisionNode') return '#f59e0b';
              if (n.type === 'outputNode') return '#10b981';
              return '#6366f1';
            }}
          />
        </ReactFlow>
      </Card>

      {/* Execution Timeline, Per-Agent Response Inspector & Final Output */}
      {displayedSteps.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
          {/* Left: Execution Timeline & Duration */}
          <Card className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  Execution Timeline
                </h3>
                <p className="text-xs text-slate-400">
                  Click any step to inspect its chained Input → Output payload
                </p>
              </div>
              {latestReport && (
                <Badge variant="emerald">
                  Total: {latestReport.totalDurationMs}ms
                </Badge>
              )}
            </div>

            <div className="space-y-2.5">
              {displayedSteps.map((step, idx) => {
                const isSelected = idx === selectedStepIndex;
                return (
                  <button
                    key={`${step.nodeId}-${idx}`}
                    type="button"
                    onClick={() => setSelectedStepIndex(idx)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-indigo-600/20 border-indigo-500/60 shadow-md'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-mono font-bold text-indigo-300 shrink-0">
                        {step.stepIndex}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-white truncate">
                          {step.nodeLabel}
                        </p>
                        <p className="text-[11px] font-mono text-cyan-400 truncate">
                          {step.capabilitySlug || step.nodeKind}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono text-emerald-400">
                        {step.durationMs}ms
                      </span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Right: Per-Agent Chained Input/Output & Final Pipeline Output */}
          <Card className="lg:col-span-7 space-y-4">
            {inspectedStep && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      Step {inspectedStep.stepIndex}: {inspectedStep.nodeLabel}
                      {inspectedStep.handshakeToken && (
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                          Handshake: {inspectedStep.handshakeToken}
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">
                      {inspectedStep.agentDid || 'Orchestrator Internal Node'} •{' '}
                      Duration: {inspectedStep.durationMs}ms
                    </p>
                  </div>
                  <Badge variant="cyan">{inspectedStep.nodeKind}</Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                      <span>Upstream Input Received</span>
                      <ArrowRight className="w-3 h-3 text-cyan-400" />
                    </p>
                    <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-56">
                      {JSON.stringify(inspectedStep.inputPayload, null, 2)}
                    </pre>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1.5">
                      Agent Stage Output (Piped to Next Node)
                    </p>
                    <pre className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30 font-mono text-[11px] text-emerald-200 overflow-x-auto max-h-56">
                      {JSON.stringify(inspectedStep.outputPayload, null, 2)}
                    </pre>
                  </div>
                </div>
              </>
            )}

            {latestReport && (
              <div className="pt-3 border-t border-slate-800">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                    Final Aggregated Workflow Output
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    Completed at {latestReport.completedAt} (
                    {latestReport.totalDurationMs}ms total)
                  </span>
                </div>
                <pre className="p-3.5 rounded-xl bg-slate-950 border border-indigo-500/30 font-mono text-xs text-cyan-200 overflow-x-auto max-h-48">
                  {JSON.stringify(latestReport.finalOutput, null, 2)}
                </pre>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};
