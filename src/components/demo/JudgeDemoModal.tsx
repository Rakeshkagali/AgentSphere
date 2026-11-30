import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Sparkles,
  CheckCircle2,
  Loader2,
  Globe,
  ShieldCheck,
  Cpu,
  Zap,
  Award,
  ArrowRight,
  Play,
} from 'lucide-react';
import { useAgentStore } from '../../store/useAgentStore';
import { workflowOrchestrator } from '../../services/workflowOrchestrator';
import { WorkflowExecutionReport } from '../../types/agent';
import { cn } from '../../utils/cn';

const DEMO_PHASES = [
  {
    key: 'discovery',
    label: '1. Manifest Discovery',
    desc: 'Resolving /.well-known/agent.json for Career, Resume, Learning & Interview Agents',
    icon: Globe,
  },
  {
    key: 'handshake',
    label: '2. Mutual DID Handshake',
    desc: 'Establishing Ed25519 / WebCrypto P-256 session tokens across 4 autonomous nodes',
    icon: Zap,
  },
  {
    key: 'trust',
    label: '3. Automated Trust Validation',
    desc: 'Verifying 40% Success • 20% Latency • 20% Uptime • 20% Schema Validation scores',
    icon: ShieldCheck,
  },
  {
    key: 'execution',
    label: '4. Multi-Agent Pipeline Execution',
    desc: 'Piping Career Agent → Resume Agent → Learning Agent → Interview Agent outputs',
    icon: Cpu,
  },
  {
    key: 'result',
    label: '5. Final Verified Result',
    desc: 'Synthesizing cryptographic Career Readiness & Offer Attestation Package',
    icon: Award,
  },
];

export const JudgeDemoModal: React.FC = () => {
  const navigate = useNavigate();
  const {
    isDemoModalOpen,
    setDemoModalOpen,
    provisionJudgeDemoAgents,
    recordWorkflowExecution,
  } = useAgentStore();

  const [currentPhaseIdx, setCurrentPhaseIdx] = useState<number>(0);
  const [activeAgentIdx, setActiveAgentIdx] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [executionReport, setExecutionReport] =
    useState<WorkflowExecutionReport | null>(null);
  const runIdRef = React.useRef<number>(0);

  const runAutomatedJudgeDemo = async () => {
    const currentRunId = ++runIdRef.current;
    setIsRunning(true);
    setCurrentPhaseIdx(0);
    setActiveAgentIdx(0);
    setExecutionReport(null);

    // Provision Career Agent, Resume Agent, Learning Agent, Interview Agent
    const { demoAgents, demoWorkflow } = provisionJudgeDemoAgents();

    // Animate Phase 1: Discovery
    for (let i = 0; i < demoAgents.length; i++) {
      if (runIdRef.current !== currentRunId) return;
      setActiveAgentIdx(i);
      await new Promise((r) => setTimeout(r, 240));
    }

    // Animate Phase 2: Handshake
    if (runIdRef.current !== currentRunId) return;
    setCurrentPhaseIdx(1);
    await new Promise((r) => setTimeout(r, 550));

    // Animate Phase 3: Trust Validation
    if (runIdRef.current !== currentRunId) return;
    setCurrentPhaseIdx(2);
    await new Promise((r) => setTimeout(r, 550));

    // Animate Phase 4: Multi-Agent Execution
    if (runIdRef.current !== currentRunId) return;
    setCurrentPhaseIdx(3);
    const report = await workflowOrchestrator.executeWorkflow(
      demoWorkflow,
      demoAgents,
      {
        onStepComplete: (step) => {
          if (runIdRef.current !== currentRunId) return;
          if (step.stepIndex >= 2 && step.stepIndex <= 5) {
            setActiveAgentIdx(step.stepIndex - 2);
          }
        },
      }
    );

    if (runIdRef.current !== currentRunId) return;
    recordWorkflowExecution(report);
    setExecutionReport(report);

    // Phase 5: Complete
    setCurrentPhaseIdx(4);
    setIsRunning(false);
  };

  useEffect(() => {
    if (isDemoModalOpen) {
      void runAutomatedJudgeDemo();
    } else {
      runIdRef.current += 1;
    }
  }, [isDemoModalOpen]);

  if (!isDemoModalOpen) return null;

  const demoAgentCards = [
    {
      name: 'Career Agent',
      domain: 'career.navigator.ai',
      did: 'did:web:career.navigator.ai:autonomous',
      role: 'Stage 1 • Role & Market Intelligence',
      outputSummary:
        'Matched "Principal Agentic AI Systems Architect" (98.4% fit, $210K-$265K band)',
    },
    {
      name: 'Resume Agent',
      domain: 'resume.synthesizer.io',
      did: 'did:web:resume.synthesizer.io:autonomous',
      role: 'Stage 2 • ATS & Skill Graph Optimizer',
      outputSummary:
        'Synthesized 96% ATS score & quantified 280K+ A2A handshakes/day architecture impact',
    },
    {
      name: 'Learning Agent',
      domain: 'academy.upskill.org',
      did: 'did:web:academy.upskill.org:autonomous',
      role: 'Stage 3 • Adaptive Curriculum & Credentials',
      outputSummary:
        'Generated 3-week ZK-ML & DID:WEB mastery sprint + verifiable W3C credential',
    },
    {
      name: 'Interview Agent',
      domain: 'mock.interviewer.dev',
      did: 'did:web:mock.interviewer.dev:autonomous',
      role: 'Stage 4 • Technical Readiness Evaluator',
      outputSummary:
        'Verdict: STRONG HIRE (Top 2% Percentile — 97.5% Architecture Confidence)',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl rounded-3xl bg-sphere-surface border border-indigo-500/40 shadow-[0_0_60px_-10px_rgba(99,102,241,0.4)] overflow-hidden">
        {/* Top Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-indigo-950/90 via-slate-900 to-cyan-950/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white shadow-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-white">
                  Autonomous 4-Agent Hackathon Demo Mode
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  FEATURE 6 • Live Orchestration
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Automatically provisioning & orchestrating Career Agent → Resume
                Agent → Learning Agent → Interview Agent
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDemoModalOpen(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[80vh] overflow-y-auto space-y-6">
          {/* 5 Animated Protocol Phases Stepper */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
            {DEMO_PHASES.map((phase, idx) => {
              const Icon = phase.icon;
              const isDone = currentPhaseIdx > idx || (!isRunning && currentPhaseIdx === 4);
              const isCurrent = isRunning && currentPhaseIdx === idx;

              return (
                <div
                  key={phase.key}
                  className={cn(
                    'p-3 rounded-xl border transition-all duration-300',
                    isCurrent
                      ? 'bg-indigo-600/25 border-cyan-400 shadow-[0_0_20px_-5px_rgba(34,211,238,0.5)]'
                      : isDone
                      ? 'bg-emerald-950/30 border-emerald-500/40'
                      : 'bg-slate-900/60 border-slate-800 opacity-60'
                  )}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <Icon
                      className={cn(
                        'w-4 h-4',
                        isCurrent
                          ? 'text-cyan-300'
                          : isDone
                          ? 'text-emerald-400'
                          : 'text-slate-500'
                      )}
                    />
                    {isCurrent && (
                      <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                    )}
                    {isDone && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    )}
                  </div>
                  <p className="text-xs font-bold text-white">{phase.label}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">
                    {phase.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* 4 Chained Autonomous Agents Pipeline Visualization */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                Provisioned 4-Agent Pipeline (Chained JSON-RPC Execution)
              </span>
              <span className="text-xs font-mono text-emerald-400">
                All 4 Agents Added to Global Registry & Workflow Studio
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {demoAgentCards.map((card, idx) => {
                const isExecuted =
                  currentPhaseIdx === 4 ||
                  (currentPhaseIdx === 3 && activeAgentIdx >= idx);

                return (
                  <div
                    key={card.name}
                    className={cn(
                      'p-3.5 rounded-2xl border transition-all duration-300 relative',
                      isExecuted
                        ? 'bg-slate-900/95 border-emerald-500/50 shadow-lg'
                        : 'bg-slate-950/80 border-slate-800'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-indigo-300 uppercase font-bold">
                        {card.role}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        Trust 99
                      </span>
                    </div>

                    <h4 className="mt-1.5 text-sm font-bold text-white">
                      {card.name}
                    </h4>
                    <p className="text-[11px] font-mono text-cyan-400 truncate">
                      {card.domain}
                    </p>

                    <div className="mt-3 pt-2.5 border-t border-slate-800/90 text-[11px] text-slate-300 leading-relaxed">
                      {isExecuted ? (
                        <span className="text-emerald-200">
                          ✓ {card.outputSummary}
                        </span>
                      ) : (
                        <span className="text-slate-500">
                          Awaiting upstream agent output...
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Final Orchestration Result JSON */}
          {executionReport && (
            <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/40 space-y-2 animate-fadeIn">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Orchestration Complete in {executionReport.totalDurationMs}ms —
                  Final Chained Output
                </span>
                <span className="text-xs font-mono text-slate-400">
                  Execution ID: {executionReport.executionId}
                </span>
              </div>
              <pre className="font-mono text-[11px] text-cyan-200 overflow-x-auto max-h-44 leading-relaxed">
                {JSON.stringify(executionReport.finalOutput, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-sphere-card border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => void runAutomatedJudgeDemo()}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            Replay Demo Animation
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setDemoModalOpen(false);
                navigate('/workflow-studio');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg transition-all"
            >
              Inspect in Workflow Studio
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDemoModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

