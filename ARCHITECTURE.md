# AgentSphere — Technical Architecture Specification

This document details the internal engineering architecture, protocol specifications, cryptographic flows, and state management design of **AgentSphere**.

---

## 1. Layered System Architecture

AgentSphere is designed as a modular, strictly typed TypeScript single-page application structured into five clean layers:

```mermaid
flowchart TD
  subgraph L1["1. Presentation & Visualization Layer (src/pages & src/components)"]
    P1["ExecutiveOverview.tsx\n(Recharts Telemetry)"]
    P2["WorkflowStudio.tsx\n(ReactFlow DAG Canvas)"]
    P3["LiveAgentRegistry.tsx\n(/.well-known Importer)"]
    P4["AgentPlayground.tsx\n(Monaco + Textarea RPC)"]
    P5["TrustVerification.tsx\n(WebCrypto Workbench)"]
    P6["NetworkVisualization.tsx\n(SVG Packet Mesh)"]
  end

  subgraph L2["2. State & Persistence Layer (src/store/useAgentStore.ts)"]
    ZS["Zustand Store + persist Middleware\nlocalStorage Key: agentsphere-open-web-storage-v1"]
  end

  subgraph L3["3. Orchestration & Runtime Engine (src/runtime & src/services)"]
    RT["runtime.ts\ndiscoverAgent / invokeAgent / handshake\nvalidateResponse / trackLatency / trackSuccess"]
    WO["workflowOrchestrator.ts\nKahn's Topological Sort & Chained Payload Execution"]
  end

  subgraph L4["4. Cryptographic & Validation Services (src/services)"]
    WC["webCryptoService.ts\nwindow.crypto.subtle ECDSA P-256 & SHA-256"]
    MV["manifestValidator.ts\nDeterministic Schema & Field Verifier"]
    TSE["trustScoreEngine.ts\n40/20/20/20 Automated Reputation Engine"]
    ARS["agentRegistryService.ts\nW3C did:web & AgentNode Factory"]
  end

  subgraph L5["5. Static Protocol Endpoints (public/.well-known)"]
    WK1["/.well-known/agent.json\nSelf-Hosted Agent Manifest"]
    WK2["/.well-known/did.json\nW3C DID Document (JsonWebKey2020)"]
  end

  L1 <--> L2
  L1 --> L3
  L2 --> L4
  L3 --> L4
  L3 --> L5
```

---

## 2. Core Subsystem Specifications

### 2.1 Open Agentic Web Discovery Lifecycle (`src/runtime/runtime.ts`)

When a user or upstream orchestrator calls `agentRuntime.discoverAgent(websiteUrl, options)`, the runtime executes a deterministic 5-stage pipeline:

```mermaid
sequenceDiagram
  autonumber
  participant User as Developer / Orchestrator
  participant RT as runtime.discoverAgent()
  participant Remote as https://domain/.well-known/agent.json
  participant MV as manifestValidator.ts
  participant Store as useAgentStore (Zustand)

  User->>RT: Enter Website URL (e.g. https://stripe.com)
  RT->>RT: Normalize host & set AbortController(timeoutMs)
  RT->>Remote: HTTP GET /.well-known/agent.json
  alt Direct HTTP 200 OK
    Remote-->>RT: Raw JSON String
  else Browser CORS Block & Edge Fallback Enabled
    RT-->>RT: Resolve via Edge CORS Domain Descriptor
  else Timeout / Network Failure
    Remote-->>RT: AbortError / Network Exception
    RT->>RT: trackLatency() & trackSuccess(false)
  end
  RT->>MV: parseAndValidateJson(rawText)
  MV-->>RT: ValidationResult (isValid, validationScore, errors, normalizedManifest)
  RT->>RT: trackLatency(domain, elapsedMs) & trackSuccess(domain, isValid)
  alt Manifest isValid === true
    RT->>Store: importManifestAgent(normalizedManifest, validationScore, latencyMs)
    Store->>Store: Compute 40/20/20/20 Trust Score & Persist to localStorage
  end
```

---

### 2.2 Multi-Agent Workflow Orchestrator (`src/services/workflowOrchestrator.ts`)

The Workflow Studio allows developers to wire arbitrary Directed Acyclic Graphs (DAGs) of agents using **ReactFlow**.

1. **Topological Execution Ordering (`resolveExecutionOrder`)**:
   - Computes in-degrees for every node in the graph (`inputNode`, `agentNode`, `decisionNode`, `outputNode`).
   - Uses Kahn's algorithm (prioritizing `inputNode` roots) to produce a deterministic execution sequence.
2. **Automatic Output-to-Input Payload Piping (`executeWorkflow`)**:
   - **Stage 1 (`inputNode`)**: Parses the initial JSON trigger payload into `currentPayload`.
   - **Stage $k$ (`agentNode`)**:
     - Executes a mutual DID handshake (`agentRuntime.handshake(prevAgent, currentAgent)`) to obtain a cryptographic `sessionToken`.
     - Invokes `agentRuntime.invokeAgent()` passing the upstream `currentPayload` inside `params.input.chainedInputFromPreviousStage`.
     - Captures the agent's synthesized output and assigns it as the new `currentPayload` for Stage $k+1$.
   - **Stage $m$ (`decisionNode`)**: Evaluates policy gates (e.g., `trustScore >= 90 && threatScore === 0`) and attaches a signed `policyGate` approval stamp.
   - **Final Stage (`outputNode`)**: Wraps the complete chain of custody and outputs the aggregated result along with per-step latency telemetry.

---

### 2.3 Browser-Native WebCrypto Trust Engine (`src/services/webCryptoService.ts`)

AgentSphere implements real client-side public-key cryptography using the Web Cryptography API (`window.crypto.subtle`):

```mermaid
flowchart LR
  GEN["crypto.subtle.generateKey\nECDSA P-256 (sign, verify)"] --> EXP["crypto.subtle.exportKey\nJWK + SPKI ArrayBuffer"]
  EXP --> FP["crypto.subtle.digest('SHA-256')\nKey Fingerprint (SHA256:xx:xx...)"]
  EXP --> DID["Synthesize W3C /.well-known/did.json\nJsonWebKey2020 VerificationMethod"]
  EXP --> SIGN["crypto.subtle.sign\nECDSA + SHA-256 Hex Signature"]
  SIGN --> VER["crypto.subtle.verify\nTamper-Evident Payload Verification"]
```

- **Why ECDSA P-256 (`SHA-256`)?**: Supported natively across 100% of modern Chromium, Firefox, and Safari WebCrypto implementations without external WASM polyfills.
- **Tamper Detection**: Modifying even a single byte of the signed payload causes `crypto.subtle.verify()` to return `false`, immediately flagging payload tampering in the UI.

---

### 2.4 Automated Trust Score Engine (`src/services/trustScoreEngine.ts`)

Every agent's trust score is dynamically computed from four live telemetry inputs:

| Component | Weight | Raw Input Range | Normalization Rule | Max Points |
| :--- | :--- | :--- | :--- | :--- |
| **Success Rate** | `40%` | $0\% - 100\%$ | $\text{rawSuccessPct} \times 0.40$ | `40.0 pts` |
| **Response Latency** | `20%` | $1\text{ms} - 1200\text{ms}$ | Piecewise linear curve ($\le 25\text{ms} = 100$, $100\text{ms} = 90$, $250\text{ms} = 75$) $\times 0.20$ | `20.0 pts` |
| **Node Uptime** | `20%` | $0\% - 100\%$ | $\text{rawUptimePct} \times 0.20$ | `20.0 pts` |
| **Manifest Validation** | `20%` | $0 - 100$ | Schema & field compliance score $\times 0.20$ | `20.0 pts` |
| **Total Trust Score** | **`100%`** | **$0 - 100$** | Rounded integer mapped to `TrustTier` | **`100 pts`** |

**Trust Tiers**:
- `95 – 100`: **Verified Sovereign** (`verified-sovereign`)
- `88 – 94`: **Enterprise Trusted** (`enterprise-trusted`)
- `75 – 87`: **Community Audited** (`community-audited`)
- `< 75`: **Unverified Node** (`unverified`)

---

## 3. Directory & Module Structure

```text
AgentSphere/
├── public/
│   ├── favicon.svg                  # Vector brand icon
│   └── .well-known/
│       ├── agent.json               # Self-hosted Open Agentic Web manifest
│       └── did.json                 # Self-hosted W3C DID Document
├── src/
│   ├── components/
│   │   ├── cards/                   # Reusable SaaS cards (StatCard, AgentCard, CapabilityCard, TrustScoreCard)
│   │   ├── demo/                    # JudgeDemoModal (1-click 4-agent automated orchestration)
│   │   ├── layout/                  # AppLayout, Sidebar, Header, PageHeader
│   │   ├── runtime/                 # RuntimeMetricsPanel (live RTT chart & execution trace)
│   │   ├── ui/                      # Badge, AgentManifestModal, JsonCodeEditor (Monaco + Textarea)
│   │   └── workflow/                # Custom ReactFlow nodes (Input, Agent, Decision, Output)
│   ├── data/
│   │   └── mockAgents.ts            # Initial 5 sovereign agents, A2A links, and audit events
│   ├── pages/                       # 11 routed platform pages
│   ├── runtime/
│   │   ├── runtime.ts               # Core Open Agentic Web runtime simulator & HTTP client
│   │   └── agentRuntime.ts          # Barrel re-export
│   ├── services/
│   │   ├── agentRegistryService.ts  # DID synthesis & manifest-to-AgentNode conversion
│   │   ├── manifestValidator.ts     # Schema validator for /.well-known/agent.json
│   │   ├── trustScoreEngine.ts      # 40/20/20/20 automated trust calculator
│   │   ├── webCryptoService.ts      # Browser window.crypto.subtle ECDSA P-256 service
│   │   └── workflowOrchestrator.ts  # Multi-agent topological DAG execution engine
│   ├── store/
│   │   └── useAgentStore.ts         # Persisted Zustand global state store
│   ├── types/
│   │   └── agent.ts                 # Complete TypeScript domain interfaces
│   └── utils/
│       ├── cn.ts                    # Tailwind class merger
│       └── formatters.ts            # Compact numbers, DID truncation, semantic colors
├── vercel.json                      # Production SPA routing & .well-known CORS headers
└── vite.config.ts                   # Vendor chunk splitting & build optimization
```

