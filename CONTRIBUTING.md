# Contributing to AgentSphere

Thank you for your interest in contributing to **AgentSphere — The Open Agentic Web Orchestration Platform**!

---

## 1. Codebase Standards

- **Strict TypeScript**: All new modules, components, services, and store actions must be strictly typed in `src/types/agent.ts` with zero `any` types. Run `npm run lint` (`tsc --noEmit`) before committing.
- **Modular Architecture**:
  - **Protocol & Validation Logic**: Place in `src/services/` or `src/runtime/`.
  - **Global Persisted State**: Add slices or actions to `src/store/useAgentStore.ts`.
  - **Reusable UI Primitives**: Place cards in `src/components/cards/` and generic primitives in `src/components/ui/`.
- **Design System**: Maintain the dark cyber-SaaS aesthetic (`bg-sphere-bg`, `bg-sphere-card`, `border-slate-800`, and `indigo` / `cyan` / `emerald` accents).

---

## 2. How to Add a New Agent Protocol or Capability Category

1. **Extend Domain Types**:
   - Open [src/types/agent.ts](./src/types/agent.ts) and add the new protocol identifier to `AgentProtocol` or category to `CapabilityCategory`.
2. **Update Validator Rules**:
   - Update [src/services/manifestValidator.ts](./src/services/manifestValidator.ts) so `/.well-known/agent.json` imports recognize the new protocol.
3. **Add Sample Capabilities**:
   - Register sample descriptors in [src/data/mockAgents.ts](./src/data/mockAgents.ts) or test via the **Manifest Builder** (`/manifest-builder`).

---

## 3. How to Add a Custom Workflow Node Type

1. Define the new node kind in `WorkflowNodeKind` inside [src/types/agent.ts](./src/types/agent.ts).
2. Create the ReactFlow node component in [src/components/workflow/WorkflowNodes.tsx](./src/components/workflow/WorkflowNodes.tsx) and register it in `WORKFLOW_NODE_TYPES`.
3. Add execution handling for the node kind inside `workflowOrchestrator.executeWorkflow()` in [src/services/workflowOrchestrator.ts](./src/services/workflowOrchestrator.ts).

---

## 4. Pull Request Checklist

- [ ] `npm run lint` passes with zero TypeScript errors.
- [ ] `npm run build` completes cleanly with zero bundle warnings.
- [ ] New state properties (if any) are compatible with Zustand `localStorage` persistence in `useAgentStore.ts`.
- [ ] Documentation in `FEATURES.md` and `ARCHITECTURE.md` is updated to reflect new capabilities.

