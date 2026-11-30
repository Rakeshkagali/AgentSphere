# AgentSphere

**Tagline:** Open Agentic Web Orchestration Platform

---

## 1. Inspiration

For more than three decades, the World Wide Web was designed around a single assumption: a human being is sitting behind a browser, reading visual layouts and clicking buttons. Today, that assumption is breaking down rapidly. Autonomous AI agents are becoming the primary actors on the internet—researching markets, negotiating supply chains, auditing security postures, and executing financial settlements.

Yet when an autonomous agent attempts to interact with an external website today, it hits an architectural wall. Agents are forced to either scrape fragile HTML DOM trees designed for human eyes or rely on closed, proprietary API silos that require manual onboarding and centralized gatekeepers. Even worse, when two agents from different organizations need to collaborate, there is no standardized way to answer four foundational questions:

1. **Discovery:** *How does an agent automatically discover what capabilities a website exposes?*
2. **Identity:** *How does an agent cryptographically prove its domain ownership rather than a spoofed middleman?*
3. **Reputation:** *How do we quantify whether an external agent is reliable, fast, and schema-compliant?*
4. **Orchestration:** *How can developers visually connect agents across domains so the output of one drives the input of the next?*

Just as DNS, HTTP, and SSL/TLS transformed isolated servers into the modern web, we built the missing protocol and orchestration layer for the next era of the internet: **AgentSphere — the Open Agentic Web Orchestration Platform.**

---

## 2. What it does

**AgentSphere** transforms isolated websites into a discoverable, cryptographically verifiable, and self-orchestrating mesh of autonomous agents across a twelve-module SaaS platform:

### 🌐 Live Agent Discovery & Agent Manifest Validation
With our **Live Agent Registry** (`/live-registry`), any website on the internet can declare its autonomous agent by hosting a machine-readable manifest at `https://<domain>/.well-known/agent.json`. When a user or upstream agent enters a website URL into AgentSphere, our runtime automatically fetches the manifest over HTTP, enforces configurable `AbortController` SLA timeouts, and runs it through our deterministic **Manifest Validator** (`manifestValidator.ts`). The validator inspects required fields (`name`, `version`, `capabilities`, `endpoint`), verifies JSON-LD input/output contracts, resolves **W3C `did:web` identities**, and gracefully handles malformed JSON, missing fields, timeouts, and cross-origin (`CORS`) restrictions.

### 🔗 Workflow Studio & Multi-Agent Orchestration
Discovery is only the beginning—the true power of the Open Agentic Web is multi-agent collaboration. In **Workflow Studio** (`/workflow-studio`), built on a dark-cyber **ReactFlow** canvas, developers visually construct multi-agent Directed Acyclic Graphs (DAGs) using four specialized node types:
- **Input Trigger Nodes:** Define the initial JSON payload or intent that initiates a pipeline.
- **Agent Execution Nodes:** Bind to any discovered web agent and capability, displaying live trust badges and execution latency.
- **Decision Gate Nodes:** Enforce conditional zero-trust policy rules (e.g., `trustScore >= 90 && threatScore === 0`) before permitting downstream execution.
- **Output Sink Nodes:** Aggregate the final multi-hop execution receipt.

When a developer clicks **Execute Workflow**, our topological orchestrator resolves graph dependencies, performs mutual DID handshakes between connected agents, and **automatically pipes the structured JSON output of Agent $N$ directly into the input envelope of Agent $N+1$**. Developers can click any step in the **Execution Timeline** to inspect the exact upstream input received, the transformed output produced, and the millisecond round-trip duration.

### 🔐 WebCrypto Trust Verification & `did:web` Identities
To eliminate spoofed agents and payload tampering, AgentSphere includes a browser-native **WebCrypto Trust Engine** (`/trust-verification`) powered by `window.crypto.subtle`. Developers generate exportable **ECDSA P-256** key pairs directly in the browser, compute cryptographic **SHA-256 Key Fingerprints**, and export standards-compliant **W3C `/.well-known/did.json`** documents (`JsonWebKey2020`) alongside PEM-encoded public keys. Using the interactive signing workbench, users sign any JSON-RPC payload with their private key and verify authenticity against the public key. We also built a **1-Click Tamper Attack Simulator** that injects an unauthorized byte modification into a signed message—proving in real time that `crypto.subtle.verify()` immediately detects and rejects tampered agent communications.

### 🛡️ Automated 40/20/20/20 Trust Score Engine
Static badges fail in dynamic distributed systems. AgentSphere's **Trust Center** (`/trust`) implements a live mathematical reputation engine (`trustScoreEngine.ts`) that recalculates every agent's Trust Score automatically on every discovery probe, handshake, and capability invocation:
$$\text{Trust Score} = 0.40(\text{Success Rate}) + 0.20(\text{Response Latency}) + 0.20(\text{Node Uptime}) + 0.20(\text{Schema Validation})$$
Agents are dynamically categorized into **Verified Sovereign** (`95–100`), **Enterprise Trusted** (`88–94`), **Community Audited** (`75–87`), or **Unverified** tiers, with every score delta recorded in an immutable Zero-Trust Attestation Ledger.

### 🕸️ Network Visualization, Marketplace & Developer Tooling
- **Network Visualization (`/network`):** An interactive orbital SVG topology graph visualizing live peer-to-peer A2A channels, animated cyan packet streams, manual cross-domain frame dispatching, and a live **JSON-RPC 2.0 Wire Frame Inspector**.
- **Public Manifest Builder (`/manifest-builder`):** A visual studio where website owners configure their agent's metadata and capabilities, preview live schema validation, and copy or download a production-ready `agent.json` file.
- **Interactive Agent Playground (`/playground`):** A dual-engine RPC sandbox (**Monaco Editor** + instant code textarea fallback) for crafting custom request payloads, invoking live agent endpoints, and replaying persisted invocation history.
- **Agent Marketplace (`/marketplace`) & Executive Overview (`/executive`):** Ranked discovery shelves (**Top Trusted**, **Most Used**, **Newest**) paired with an executive **Recharts** analytics command center tracking message throughput, trust-versus-latency distributions, and network health.

### 🚀 1-Click Judge Demo Mode
To give hackathon judges an immediate walkthrough, clicking **`Judge Demo Mode`** in the top header provisions four autonomous agents—**Career Agent (`career.navigator.ai`) → Resume Agent (`resume.synthesizer.io`) → Learning Agent (`academy.upskill.org`) → Interview Agent (`mock.interviewer.dev`)**—and animates all five protocol phases (**Manifest Discovery → Mutual DID Handshake → Automated Trust Validation → Chained Pipeline Execution → Final Verified Result**) in seconds.

---

## 3. How we built it

- **Frontend Framework & Design System:** Built with **React 18.3**, **TypeScript 5.6**, **Vite 5.4**, **TailwindCSS 3.4**, and **React Router v6**, engineered around a custom glassmorphic dark cyber-SaaS aesthetic.
- **Multi-Agent Topological Orchestrator:** Implemented in `src/services/workflowOrchestrator.ts` and `src/pages/WorkflowStudio.tsx` using **ReactFlow** (`reactflow`). We implemented Kahn's topological sorting algorithm (`resolveExecutionOrder`) to convert visual node-edge graphs into deterministic execution plans and wrap inter-agent payloads in verifiable JSON-RPC 2.0 envelopes.
- **Browser-Native Cryptography:** Engineered in `src/services/webCryptoService.ts` using the native **Web Cryptography API (`window.crypto.subtle`)**—specifically `generateKey`, `exportKey` (`jwk` and `spki`), `digest` (`SHA-256`), `sign`, and `verify` over the `ECDSA P-256` curve.
- **Open Agentic Runtime Simulator:** Created `src/runtime/runtime.ts` exposing six strongly typed protocol primitives: `discoverAgent()`, `invokeAgent()`, `validateResponse()`, `handshake()`, `trackLatency()`, and `trackSuccess()`, complete with rolling RTT sparklines rendered in `RuntimeMetricsPanel.tsx`.
- **Full Client-Side Persistence:** Powered by **Zustand v5** with `persist` middleware (`localStorage`) and custom `onRehydrateStorage` hooks that synchronize both store slices and in-memory runtime counters across page reloads.

---

## 4. Challenges we ran into

1. **Navigating Browser CORS Policies During Live `/.well-known/agent.json` Discovery:**
   - Fetching `https://<domain>/.well-known/agent.json` directly from a browser hits CORS blocks when third-party servers omit `Access-Control-Allow-Origin: *`. We overcame this by self-hosting real, CORS-enabled `/.well-known/agent.json` and `/.well-known/did.json` endpoints on our deployment for true HTTP 200 verification, while building an **Edge CORS Fallback Resolver** in `runtime.ts` alongside seven deterministic test presets.
2. **Piping Payloads Across Heterogeneous Agent Schemas:**
   - Chaining independent agents in **Workflow Studio** meant that Stage $N$'s output structure needed to be consumable by Stage $N+1$ without losing provenance. We solved this by designing a canonical A2A invocation envelope that injects `chainedInputFromPreviousStage` alongside the mutual `handshakeSession` token.
3. **Preventing Async Race Conditions in Animated Orchestrations:**
   - Rapid user interactions—such as replaying or closing **Judge Demo Mode** mid-flight—could trigger overlapping async animations. We resolved this with monotonic `runIdRef` cancellation guards and automatic key-signature synchronization.

---

## 5. Accomplishments that we're proud of

- **A Complete, Self-Contained Protocol Loop:** A developer can build a manifest in **Manifest Builder**, generate a cryptographic `did.json` key pair in **Trust Verification**, discover and validate the manifest in **Live Agent Registry**, invoke its capabilities in **Agent Playground**, and wire it into a multi-agent DAG in **Workflow Studio**—all inside one cohesive platform.
- **Zero-Mock Cryptography:** Implementing genuine `window.crypto.subtle` ECDSA P-256 signing and verification so judges can tamper with a signed payload live on screen and watch verification fail mathematically.
- **Instant Judge Comprehension via 1-Click Demo Mode:** Creating a self-running 4-agent orchestration (`Career → Resume → Learning → Interview`) that visually proves the value of the Open Agentic Web in seconds.

---

## 6. What we learned

- **`did:web` is the Pragmatic Bridge to Decentralized Identity:** Anchoring W3C Decentralized Identifiers directly to existing HTTPS domains (`/.well-known/did.json`) gives websites verifiable cryptographic agent identities today without blockchain gas fees.
- **Trust Must Be a Continuous Function of Telemetry:** Combining **40% Success Rate, 20% Latency, 20% Uptime, and 20% Schema Validation** into an automated score creates natural incentives for agent operators to maintain fast, schema-compliant endpoints.

---

## 7. What's next for AgentSphere

1. **Global Edge Crawler & Semantic Vector Index:** Deploying a distributed Cloudflare Worker crawler that continuously discovers and indexes `/.well-known/agent.json` manifests across the internet into a `pgvector` semantic capability search engine.
2. **Autonomous HTTP `x402` Micro-Settlements:** Embedding programmable stablecoin payment headers into `runtime.invokeAgent()` so orchestrated workflows can automatically settle per-call capability fees (`$0.001 / call`) across organizational boundaries.
3. **Open-Source Publisher SDK (`@agentsphere/sdk`):** Releasing drop-in middleware for Next.js, FastAPI, and Express that auto-generates `/.well-known/agent.json` and `/.well-known/did.json` from existing route schemas.
