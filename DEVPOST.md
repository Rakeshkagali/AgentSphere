# Devpost Submission — AgentSphere

## Project Name
**AgentSphere**

## Tagline
**The DNS, Zero-Trust Layer, and Visual Orchestrator for the Open Agentic Web — turning isolated websites into a self-organizing mesh of cryptographically verified autonomous agents.**

---

## Inspiration
For thirty years, the World Wide Web has been built for human eyes and mouse clicks. Today, a fundamental shift is underway: **autonomous AI agents are becoming the primary consumers and operators of the internet.**

Yet when an agent tries to interact with another service today, it is forced to either scrape brittle HTML DOM trees or rely on closed, proprietary API silos. We asked ourselves a simple question:
> *"What if every website could natively declare an autonomous agent at `/.well-known/agent.json`, prove its identity cryptographically with W3C `did:web`, earn a live mathematical Trust Score based on real telemetry, and visually chain its capabilities with other websites' agents in milliseconds?"*

Just as HTTP, DNS, and SSL/TLS unlocked the modern web for humans, **AgentSphere** was inspired by the need to build the foundational **Discovery, Zero-Trust Reputation, and Multi-Agent Orchestration Layer** for the **Open Agentic Web**.

---

## What it does
**AgentSphere** is an end-to-end Open Agentic Web orchestration platform that enables any website or developer to publish, discover, cryptographically verify, test, and chain autonomous web agents:

1. **Live `/.well-known/agent.json` Discovery & Validation (`Live Agent Registry`)**:
   - Enter any website URL (`https://domain.com`) and AgentSphere automatically probes `https://domain.com/.well-known/agent.json`.
   - Our deterministic **Manifest Validator** inspects required fields (`name`, `version`, `capabilities`, `endpoint`), input/output JSON schemas, and W3C `did:web` bindings while gracefully handling network timeouts, malformed JSON, missing fields, and browser CORS constraints.

2. **Visual Multi-Agent Workflow Builder (`Workflow Studio`)**:
   - Powered by a dark-cyber **ReactFlow** canvas with four custom node types (**Input Trigger**, **Agent Node**, **Decision Gate**, and **Output Sink**).
   - Users drag, connect, and rearrange agents across domains (e.g., `Search Agent → Security Analysis Agent → Settlement Agent`).
   - When executed, AgentSphere resolves the Directed Acyclic Graph (DAG) topologically, performs mutual DID handshakes between peers, and **automatically pipes the JSON output of Agent $N$ directly into the input of Agent $N+1$**, rendering a live execution timeline and per-hop payload inspector.

3. **Browser-Native WebCrypto Trust Engine (`Trust Verification`)**:
   - Built directly on `window.crypto.subtle` (**ECDSA P-256 + SHA-256**).
   - Generates real cryptographic key pairs in the browser, computes **SHA-256 Key Fingerprints**, exports standards-compliant **W3C `/.well-known/did.json`** documents, signs JSON-RPC payloads, and includes a **1-Click Tamper Attack Simulator** that proves even a single altered character immediately invalidates the cryptographic signature.

4. **Automated 40/20/20/20 Trust Score Engine (`Trust Center`)**:
   - Replaces static badges with a live mathematical reputation index recalculated on every discovery probe and capability invocation:
     $$\text{Trust Score} = 0.40(\text{Success Rate}) + 0.20(\text{Response Latency}) + 0.20(\text{Node Uptime}) + 0.20(\text{Schema Validation})$$

5. **Public Agent Manifest Builder & Interactive Developer Playground**:
   - **Manifest Builder**: Lets any website owner visually design, validate, copy, and download a compliant `agent.json` file in seconds.
   - **Agent Playground**: A dual-engine sandbox (**Monaco Editor** + instant code textarea fallback) to craft JSON-RPC requests, invoke live agent endpoints, validate response contracts, and watch trust scores update in real time.

6. **Sovereign Agent Marketplace & 1-Click Judge Demo Mode**:
   - **Marketplace**: Ranks agents across **Top Trusted**, **Most Used**, and **Newest** shelves.
   - **1-Click Judge Demo Mode**: Built specifically for hackathon evaluation—one click automatically provisions four collaborative agents (**Career Agent → Resume Agent → Learning Agent → Interview Agent**) and animates **Discovery → Mutual DID Handshake → Trust Validation → Chained Execution → Final Offer Package**.

---

## How we built it
- **Frontend & UI Architecture**: Engineered with **React 18**, **TypeScript 5.6**, **Vite**, **TailwindCSS**, and **React Router v6** using a custom glassmorphic cyber-SaaS design system.
- **Visual DAG Orchestration**: Built on **ReactFlow** (`reactflow`) coupled with a custom topological graph execution engine (`workflowOrchestrator.ts`) using Kahn's algorithm to resolve multi-hop dependencies and pipe upstream outputs into downstream inputs.
- **Cryptographic Identity & Signing**: Implemented zero-dependency browser cryptography in `webCryptoService.ts` using the native **Web Cryptography API (`window.crypto.subtle`)** for `ECDSA P-256` key generation, `SPKI`/`JWK` export, `SHA-256` fingerprinting, W3C `did:web` (`did.json`) synthesis, and tamper-evident payload signing.
- **Protocol Runtime & Telemetry**: Built `runtime.ts` supporting `discoverAgent()`, `invokeAgent()`, `validateResponse()`, `handshake()`, `trackLatency()`, and `trackSuccess()` with `AbortController` timeout enforcement and rolling SLA metrics.
- **Executive Data Visualization**: Integrated **Recharts** (`AreaChart`, `BarChart`, `PieChart`) on the **Executive Overview** dashboard and a custom animated SVG packet mesh on the **Network Visualization** page.
- **Resilient Client Persistence**: Configured **Zustand** with `persist` middleware (`localStorage`) and custom runtime rehydration so all imported manifests, custom workflows, execution traces, playground history, and WebCrypto keys survive full page reloads.

---

## Challenges we ran into
1. **Cross-Origin (`CORS`) Restrictions on `/.well-known/agent.json` Discovery**:
   - Fetching `https://domain/.well-known/agent.json` directly from a browser hits CORS blocks when third-party servers omit `Access-Control-Allow-Origin: *`. We solved this in two ways: first, by hosting a real, CORS-enabled `/.well-known/agent.json` and `/.well-known/did.json` on our own deployment (configured via `vercel.json`), and second, by building an intelligent **Edge CORS Fallback Resolver** in `runtime.ts` alongside deterministic diagnostic presets for Timeout, Invalid JSON, Missing Fields, and Network Failure scenarios.
2. **Deterministic Payload Piping Across Heterogeneous Agent Schemas**:
   - In a multi-agent workflow, Agent A's output structure rarely matches Agent B's raw input schema verbatim. We designed a standardized A2A JSON-RPC 2.0 envelope that wraps upstream outputs inside a verifiable `chainedInputFromPreviousStage` context alongside a mutual `handshakeSession` token, preserving provenance across every hop.
3. **Synchronizing Persisted State with Live In-Memory Runtime Telemetry**:
   - Ensuring that rolling latency arrays, invocation counters, and dynamically provisioned demo workflows stayed 100% synchronized across Zustand `localStorage` rehydration and live ReactFlow canvas state required custom `onRehydrateStorage` hooks and cancellation-safe async orchestration refs.

---

## Accomplishments that we're proud of
- **True End-to-End Open Agentic Web Loop**: A developer can design an `agent.json` in the **Manifest Builder**, generate its cryptographic `did.json` key pair in **Trust Verification**, import it via **Live Agent Registry**, test its RPC endpoint in the **Agent Playground**, and wire it into a multi-agent pipeline in **Workflow Studio**—all inside one cohesive platform.
- **Real Browser Cryptography (`window.crypto.subtle`)**: Instead of mocking signatures with random strings, AgentSphere generates genuine ECDSA P-256 signatures where altering a single character in the payload triggers a cryptographic verification failure.
- **1-Click Judge Demo Mode**: Delivering an automated, visually compelling 4-agent orchestration (`Career Agent → Resume Agent → Learning Agent → Interview Agent`) that demonstrates the entire protocol stack in under 10 seconds.
- **Production-Ready Engineering**: Strictly typed TypeScript codebase passing `tsc --noEmit` with zero errors and vendor-split Vite production bundles under 115 kB gzipped per chunk.

---

## What we learned
- **W3C `did:web` is the Missing Link for Agent Identity**: Binding decentralized identifiers directly to existing DNS domains via `https://<domain>/.well-known/did.json` gives autonomous agents immediate cryptographic accountability without requiring blockchain gas fees.
- **Reputation Must Be Continuous, Not Static**: Weighting live runtime telemetry (**40% Success Rate, 20% Latency, 20% Uptime, 20% Schema Validation**) creates a self-healing agent ecosystem where degraded or non-compliant nodes automatically lose routing priority in workflow decision gates.

---

## What's next for AgentSphere
1. **Distributed Edge Crawler & Global Registry Index**: Deploying a serverless Cloudflare Worker / Rust crawler that continuously indexes public `/.well-known/agent.json` and `/.well-known/did.json` endpoints across the web into a vector-searchable registry.
2. **HTTP `x402` Autonomous Micro-Settlements**: Integrating programmable stablecoin escrow headers directly into `runtime.invokeAgent()` so agents can autonomously pay peer agents per capability call (`$0.001 / call`).
3. **Open-Source SDK (`@agentsphere/sdk`)**: Publishing a lightweight middleware for Next.js, Express, and FastAPI that auto-generates `/.well-known/agent.json` and verifies incoming `did:web` signatures with a single decorator.

