# AgentSphere — Open Agentic Web Orchestration Platform

<div align="center">

[![GitHub Repo](https://img.shields.io/badge/GitHub-Rakeshkagali%2FAgentSphere-181717?style=for-the-badge&logo=github)](https://github.com/Rakeshkagali/AgentSphere)
[![Release](https://img.shields.io/badge/Release-v1.0.0-6366F1?style=for-the-badge)](https://github.com/Rakeshkagali/AgentSphere/releases/tag/v1.0.0)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![W3C DID:WEB](https://img.shields.io/badge/W3C-did%3Aweb-10B981?style=for-the-badge)](https://w3c-ccg.github.io/did-method-web/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](./LICENSE)

**The DNS, Zero-Trust Reputation Layer, and Visual Workflow Orchestrator for the Open Agentic Web.**  
*Discover `/.well-known/agent.json` manifests • Verify `did:web` cryptographic identities via WebCrypto • Visually chain multi-agent workflows with ReactFlow.*

[Quickstart](#-quickstart--installation) • [Architecture](#-system-architecture) • [Key Features](#-core-platform-modules-12-routes) • [Trust Formula](#-automated-40202020-trust-score-engine) • [Documentation](#-documentation-index)

</div>

---

## 📸 Platform Preview

### Hackathon Executive Overview (`/executive`)
![Hackathon Executive Overview](./UI%20Images/screenshot-3-dashboard.png.png)

### Multi-Agent Workflow Studio (`/workflow-studio`)
![Multi-Agent Workflow Studio](./UI%20Images/screenshot-1-workflow-studio.png.png)

### WebCrypto Trust Engine & DID Verification (`/trust-verification`)
![WebCrypto Trust Engine](./UI%20Images/screenshot-2-trust-engine.png.png)

### Live Agent Registry (`/live-registry`) & A2A Network Topology (`/network`)
| Live `/.well-known/agent.json` Discovery | Peer-to-Peer A2A Communication Mesh |
| :---: | :---: |
| ![Live Agent Registry](./UI%20Images/screenshot-5-registry.png.png) | ![A2A Network Mesh](./UI%20Images/screenshot-4-network.png.png) |

---

## 🌐 Why AgentSphere?

Today's web is designed for human clicks and brittle HTML scraping. As autonomous AI agents become the primary actors on the internet, websites lack a standardized, zero-trust mechanism to expose capabilities, prove domain identity, establish objective reputation, and collaborate across domains.

**AgentSphere** provides the complete open-source reference platform for the **Open Agentic Web**:
1. **Standardized Agent Discovery:** Automatically probes and validates `https://<domain>/.well-known/agent.json` descriptors over HTTP.
2. **Cryptographic `did:web` Identity:** Generates browser-native **ECDSA P-256** key pairs (`window.crypto.subtle`), **SHA-256 fingerprints**, and W3C `/.well-known/did.json` documents with tamper-evident payload signing.
3. **Automated 40/20/20/20 Reputation Scoring:** Continuously calculates every agent's Trust Score from live runtime telemetry rather than static badges.
4. **Visual Multi-Agent Orchestration:** Drag-and-drop **ReactFlow** DAG studio where the JSON output of Agent $N$ automatically pipes into the input of Agent $N+1$.

---

## 🏗️ System Architecture

```mermaid
flowchart TB
  subgraph Web["Open Agentic Web Domains"]
    D1["https://domain/.well-known/agent.json"]
    D2["https://domain/.well-known/did.json"]
  end

  subgraph Core["AgentSphere Runtime & Services Layer"]
    DISC["Live Discovery Engine\nruntime.discoverAgent()"]
    VAL["Manifest Validator\nservices/manifestValidator.ts"]
    CRYPTO["WebCrypto Trust Engine\nwindow.crypto.subtle (ECDSA P-256)"]
    TRUST["Automated Trust Engine\n40% Success | 20% Latency | 20% Uptime | 20% Validation"]
    ORCH["Multi-Agent Workflow Orchestrator\nTopological DAG & Output->Input Piping"]
  end

  subgraph Studio["Interactive SaaS Modules (React 18 + TypeScript + Zustand Persist)"]
    EO["Executive Overview (Recharts)"]
    WS["Workflow Studio (ReactFlow)"]
    MP["Agent Marketplace"]
    PG["Agent Playground (Monaco + RPC)"]
    TV["Trust Verification Workbench"]
    DEMO["1-Click Judge Demo Mode"]
  end

  Web --> DISC
  DISC --> VAL
  VAL --> TRUST
  CRYPTO --> TRUST
  ORCH --> TRUST
  Core <--> Studio
```

---

## 🚀 Core Platform Modules (12 Routes)

| Module | Route | Description |
| :--- | :--- | :--- |
| **1-Click Judge Demo Mode** | `Global Header` | Provisions 4 autonomous career agents (**Career → Resume → Learning → Interview**) and animates **Discovery → DID Handshake → Trust Validation → Chained Execution → Final Result**. |
| **Executive Overview** | `/executive` | High-level KPI command center powered by **Recharts** (`AreaChart`, `BarChart`, `PieChart`) tracking A2A message velocity, trust vs. latency, and workflow throughput. |
| **Workflow Studio** | `/workflow-studio` | Visual **ReactFlow** DAG builder with 4 custom node types (`Input`, `Agent`, `Decision`, `Output`), topological execution, and per-hop input/output timeline inspection. |
| **Agent Marketplace** | `/marketplace` | Sovereign agent exchange with **Top Trusted**, **Most Used**, and **Newest** spotlight shelves, category filtering, and multi-criteria ranking. |
| **Live Agent Registry** | `/live-registry` | Fetches live `https://<domain>/.well-known/agent.json` manifests with `AbortController` timeouts, schema validation, Edge CORS fallback, and 7 diagnostic test presets. |
| **Trust Verification** | `/trust-verification` | Browser-native `window.crypto.subtle` **ECDSA P-256** key pair generator, W3C `did.json` exporter, message signer, and **1-Click Tamper Attack Simulator**. |
| **Agent Playground** | `/playground` | Dual-engine JSON-RPC sandbox (**Monaco Editor** + code textarea fallback) for invoking agent capabilities and inspecting live trust score updates. |
| **Manifest Builder** | `/manifest-builder` | Visual `/.well-known/agent.json` generator with live schema validation, one-click copy, `agent.json` download, and direct registry publishing. |
| **Trust Center** | `/trust` | Displays 4-pillar automated trust matrices (`40/20/20/20` formula), peer endorsements, and the immutable Zero-Trust Attestation Ledger. |
| **Network Visualization** | `/network` | Interactive orbital SVG topology visualizing live peer-to-peer A2A channels, animated packet flows, and a JSON-RPC 2.0 wire frame inspector. |
| **Agent Directory & Discovery** | `/registry` & `/discovery` | W3C `did:web` directory and semantic capability search engine with minimum trust score threshold sliders. |

---

## 🛡️ Automated 40/20/20/20 Trust Score Engine

AgentSphere replaces static verification badges with a live mathematical reputation index computed in [`src/services/trustScoreEngine.ts`](./src/services/trustScoreEngine.ts):

$$\text{Trust Score} = 0.40 \times S_{\text{success}} + 0.20 \times S_{\text{latency}} + 0.20 \times S_{\text{uptime}} + 0.20 \times S_{\text{validation}}$$

- **$40\%$ Success Rate ($S_{\text{success}}$):** Rolling percentage of successful JSON-RPC / MCP-2.0 capability invocations.
- **$20\%$ Response Latency ($S_{\text{latency}}$):** Normalized 0–100 SLA score derived from millisecond round-trip time ($\le 25\text{ms} \rightarrow 100$).
- **$20\%$ Node Uptime ($S_{\text{uptime}}$):** Continuous endpoint heartbeat availability percentage.
- **$20\%$ Manifest Validation ($S_{\text{validation}}$):** Compliance score of `/.well-known/agent.json` and deterministic output contracts.

---

## ⚡ Quickstart & Installation

### Prerequisites
- **Node.js** `>= 18.18.0`
- **npm** `>= 9.0.0`

### 1. Clone & Install
```bash
git clone https://github.com/Rakeshkagali/AgentSphere.git
cd AgentSphere
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Typecheck & Build for Production
```bash
npm run lint
npm run build
npm run preview
```

---

## 📚 Documentation Index

- [**QUICKSTART.md**](./QUICKSTART.md) — Step-by-step local setup, guided walkthrough, and Vercel deployment instructions.
- [**ARCHITECTURE.md**](./ARCHITECTURE.md) — Deep dive into `runtime.ts`, Kahn's topological DAG orchestrator, and `window.crypto.subtle` flows.
- [**FEATURES.md**](./FEATURES.md) — Detailed walkthrough of all 12 platform routes and capabilities.
- [**DEVPOST_SUBMISSION.md**](./DEVPOST_SUBMISSION.md) — Complete hackathon project narrative.
- [**CONTRIBUTING.md**](./CONTRIBUTING.md) — Guidelines for extending protocols, adding custom workflow nodes, and submitting PRs.

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for full details.
