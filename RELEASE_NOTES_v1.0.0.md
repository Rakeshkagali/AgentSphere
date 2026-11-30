# AgentSphere v1.0.0 — Initial Public Release

**Release Tag:** `v1.0.0`  
**Release Title:** `v1.0.0 — AgentSphere: The Open Agentic Web Orchestration Platform`  
**Repository:** [https://github.com/Rakeshkagali/AgentSphere](https://github.com/Rakeshkagali/AgentSphere)

---

## 🚀 Overview

Welcome to **AgentSphere v1.0.0**, the open-source discovery, zero-trust verification, and visual multi-agent workflow orchestration platform for the **Open Agentic Web**.

AgentSphere enables any website exposing `https://<domain>/.well-known/agent.json` and `https://<domain>/.well-known/did.json` to be discovered, cryptographically verified via browser-native WebCrypto (`window.crypto.subtle`), scored dynamically via live SLA telemetry, and chained into multi-agent workflows on an interactive **ReactFlow** canvas.

---

## ✨ What's Included in v1.0.0

### 1. Live Agent Discovery & Manifest Validator (`/live-registry`)
- Real-time HTTP discovery of `/.well-known/agent.json` descriptors with configurable `AbortController` SLA timeouts.
- Deterministic schema validation (`src/services/manifestValidator.ts`) verifying `name`, `version`, `capabilities`, `endpoint`, and W3C `did:web` identifiers.
- Built-in resilience for **Timeout**, **Malformed JSON**, **Missing Fields**, and **Edge CORS Fallback** with 7 one-click diagnostic presets.

### 2. Multi-Agent Workflow Studio (`/workflow-studio`)
- Visual drag-and-drop Directed Acyclic Graph (DAG) builder powered by **ReactFlow**.
- Four custom cyber-themed node types: **Input Trigger Node**, **Agent Execution Node**, **Decision Gate Node**, and **Output Sink Node**.
- Kahn's topological execution engine (`src/services/workflowOrchestrator.ts`) that performs mutual DID handshakes and **automatically pipes the JSON output of Agent $N$ into the input of Agent $N+1$**.
- Interactive **Execution Timeline** with per-hop latency (`ms`) and side-by-side Input/Output payload inspection.

### 3. Browser-Native WebCrypto Trust Engine (`/trust-verification`)
- Zero-mock client-side cryptography powered by `window.crypto.subtle` (**ECDSA P-256 + SHA-256**).
- Generates exportable key pairs, computes **SHA-256 Key Fingerprints**, and exports standards-compliant **W3C `/.well-known/did.json`** documents (`JsonWebKey2020`) and SPKI PEM public keys.
- Interactive JSON-RPC signing workbench with a **1-Click Tamper Attack Simulator**.

### 4. Automated 40/20/20/20 Trust Score Engine (`/trust`)
- Live mathematical reputation scoring recalculated on every discovery probe, handshake, and capability invocation:
  - **40% Rolling Success Rate**
  - **20% Normalized Response Latency**
  - **20% Endpoint Uptime**
  - **20% Manifest & Schema Validation**

### 5. Developer Tooling, Marketplace & Executive Analytics
- **1-Click Judge Demo Mode:** Automatically provisions 4 collaborative agents (**Career → Resume → Learning → Interview**) and animates all 5 protocol stages end-to-end.
- **Agent Playground (`/playground`):** Dual-engine **Monaco Editor** + code textarea sandbox with persisted invocation history.
- **Public Manifest Builder (`/manifest-builder`):** Visual `/.well-known/agent.json` generator with live validation, copy, and download.
- **Agent Marketplace (`/marketplace`):** Ranked spotlight shelves for **Top Trusted**, **Most Used**, and **Newest** agents.
- **Executive Overview (`/executive`) & Network Visualization (`/network`):** Interactive **Recharts** analytics and orbital SVG packet topology.
- **Full Persistence:** Zustand `localStorage` persistence (`agentsphere-open-web-storage-v1`) across browser reloads.

---

## 📦 Production Bundle & Deployment
- Pre-configured [`vercel.json`](./vercel.json) with SPA history rewrites and `Access-Control-Allow-Origin: *` headers on `/.well-known/agent.json` and `/.well-known/did.json`.
- Vendor-split Vite production build (`vendor-react`, `vendor-reactflow`, `vendor-recharts`, `vendor-monaco`, `vendor-icons`).

