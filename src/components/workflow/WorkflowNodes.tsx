import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import {
  Play,
  Cpu,
  GitBranch,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Flag,
} from 'lucide-react';
import { WorkflowNodeData } from '../../types/agent';
import { cn } from '../../utils/cn';

const statusBorderClass = (status?: WorkflowNodeData['executionStatus']) => {
  switch (status) {
    case 'running':
      return 'border-cyan-400 shadow-[0_0_28px_-4px_rgba(34,211,238,0.65)] ring-2 ring-cyan-400/40';
    case 'completed':
      return 'border-emerald-400 shadow-[0_0_24px_-4px_rgba(16,185,129,0.5)]';
    case 'failed':
      return 'border-rose-500 shadow-[0_0_24px_-4px_rgba(244,63,94,0.5)]';
    default:
      return 'border-slate-700/90 hover:border-indigo-500/60';
  }
};

export const InputWorkflowNode: React.FC<NodeProps<WorkflowNodeData>> = ({
  data,
  selected,
}) => {
  return (
    <div
      className={cn(
        'w-56 rounded-2xl bg-[#0A1020]/95 backdrop-blur-xl border-2 p-3.5 transition-all duration-300',
        statusBorderClass(data.executionStatus),
        selected && 'ring-2 ring-indigo-500'
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
          <Play className="w-3 h-3" /> Input Trigger
        </span>
        {data.executionStatus === 'running' && (
          <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
        )}
        {data.executionStatus === 'completed' && (
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
        )}
      </div>

      <p className="mt-2 text-xs font-bold text-white truncate">{data.label}</p>
      <p className="mt-1 text-[10px] font-mono text-slate-400 line-clamp-2">
        {data.initialPayloadJson || '{ "trigger": "pipeline_start" }'}
      </p>

      <Handle
        type="source"
        position={Position.Right}
        className="!w-3.5 !h-3.5 !bg-cyan-400 !border-2 !border-slate-950"
      />
    </div>
  );
};

export const AgentWorkflowNode: React.FC<NodeProps<WorkflowNodeData>> = ({
  data,
  selected,
}) => {
  return (
    <div
      className={cn(
        'w-64 rounded-2xl bg-[#0D1428]/95 backdrop-blur-xl border-2 p-4 transition-all duration-300',
        statusBorderClass(data.executionStatus),
        selected && 'ring-2 ring-indigo-500'
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3.5 !h-3.5 !bg-indigo-400 !border-2 !border-slate-950"
      />

      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
          <Cpu className="w-3 h-3" /> Agent Node
        </span>

        <div className="flex items-center gap-1.5">
          {data.trustScore !== undefined && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
              <ShieldCheck className="w-2.5 h-2.5" />
              {data.trustScore}
            </span>
          )}
          {data.executionStatus === 'running' && (
            <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
          )}
          {data.executionStatus === 'completed' && (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          )}
        </div>
      </div>

      <h4 className="mt-2 text-sm font-bold text-white truncate">
        {data.agentName || data.label}
      </h4>
      <p className="text-[11px] font-mono text-indigo-300 truncate">
        {data.agentDomain || 'autonomous.agent.io'}
      </p>

      <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono">
        <span className="text-cyan-300 truncate">
          {data.capabilitySlug || 'a2a.execute'}
        </span>
        {data.lastDurationMs && (
          <span className="text-emerald-400 shrink-0">
            {data.lastDurationMs}ms
          </span>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!w-3.5 !h-3.5 !bg-cyan-400 !border-2 !border-slate-950"
      />
    </div>
  );
};

export const DecisionWorkflowNode: React.FC<NodeProps<WorkflowNodeData>> = ({
  data,
  selected,
}) => {
  return (
    <div
      className={cn(
        'w-60 rounded-2xl bg-[#131126]/95 backdrop-blur-xl border-2 p-3.5 transition-all duration-300',
        statusBorderClass(data.executionStatus),
        selected && 'ring-2 ring-amber-400'
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3.5 !h-3.5 !bg-amber-400 !border-2 !border-slate-950"
      />

      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <GitBranch className="w-3 h-3" /> Decision Gate
        </span>
        {data.executionStatus === 'completed' && (
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
        )}
      </div>

      <p className="mt-2 text-xs font-bold text-white truncate">{data.label}</p>
      <p className="mt-1 text-[10px] font-mono text-amber-200/90 bg-slate-950/80 px-2 py-1 rounded border border-slate-800 truncate">
        {data.conditionExpression || 'trustScore >= 85'}
      </p>

      <Handle
        type="source"
        position={Position.Right}
        className="!w-3.5 !h-3.5 !bg-amber-400 !border-2 !border-slate-950"
      />
    </div>
  );
};

export const OutputWorkflowNode: React.FC<NodeProps<WorkflowNodeData>> = ({
  data,
  selected,
}) => {
  return (
    <div
      className={cn(
        'w-56 rounded-2xl bg-[#09191B]/95 backdrop-blur-xl border-2 p-3.5 transition-all duration-300',
        statusBorderClass(data.executionStatus),
        selected && 'ring-2 ring-emerald-400'
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3.5 !h-3.5 !bg-emerald-400 !border-2 !border-slate-950"
      />

      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          <Flag className="w-3 h-3" /> Output Sink
        </span>
        {data.executionStatus === 'completed' && (
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
        )}
      </div>

      <p className="mt-2 text-xs font-bold text-white truncate">{data.label}</p>
      <p className="mt-1 text-[10px] text-slate-400">
        Aggregates chained A2A responses
      </p>
    </div>
  );
};

export const WORKFLOW_NODE_TYPES = {
  inputNode: InputWorkflowNode,
  agentNode: AgentWorkflowNode,
  decisionNode: DecisionWorkflowNode,
  outputNode: OutputWorkflowNode,
};

