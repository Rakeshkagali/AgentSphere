# AgentSphere — Complete Feature Specification

AgentSphere delivers a complete end-to-end suite of tools for discovering, validating, verifying, and orchestrating autonomous agents across the Open Agentic Web.

---

## 1. Multi-Agent Workflow Studio (`/workflow-studio`)

- **Visual Drag-and-Drop Canvas**: Powered by **ReactFlow** with custom cyber-themed nodes, interactive pan/zoom controls, and a live color-coded MiniMap.
- **Four Specialized Node Types**:
  1. **Input Trigger Node (`inputNode`)**: Defines the initial JSON payload injected into the pipeline.
  2. **Agent Execution Node (`agentNode`)**: Binds to any registered `AgentNode` in the directory, displaying its domain, capability slug, live trust score badge, and per-step execution duration.
  3. **Decision Gate Node (`decisionNode`)**: Evaluates conditional policy rules (e.g., `trustScore >= 88 && schemaValid === true`) before permitting downstream execution.
  4. **Output Sink Node (`outputNode`)**: Aggregates the final multi-agent pipeline result.
- **Live Node Property Inspector**: Clicking any node on the canvas opens an inline property editor to dynamically rebind the agent, edit the trigger JSON, or update decision expressions.
- **Automatic Output-to-Input Chaining**: Executing a workflow traverses the graph topologically and automatically pipes Stage $N$'s JSON output into Stage $N+1$'s input envelope.
- **Interactive Execution Timeline**: Inspect step-by-step execution durations (`ms`), mutual DID handshake tokens, upstream input snapshots, and synthesized stage outputs.

---

## 2. One-Click Judge Demo Mode (`Global Header -> Judge Demo Mode`)

Designed specifically for rapid, high-impact hackathon evaluation:
- **Automatic 4-Agent Provisioning**: Instantly creates and registers four collaborative career agents:
  - **Career Agent (`career.navigator.ai`)**: Synthesizes role alignment and compensation bands.
  - **Resume Agent (`resume.synthesizer.io`)**: Optimizes ATS impact using upstream role data.
  - **Learning Agent (`academy.upskill.org`)**: Generates a 3-week technical mastery sprint and W3C credential.
  - **Interview Agent (`mock.interviewer.dev`)**: Conducts a simulated architecture evaluation and outputs a hiring verdict.
- **5-Stage Animated Protocol Walkthrough**: Visually steps through **1. Manifest Discovery → 2. Mutual DID Handshake → 3. Automated Trust Validation → 4. Chained Pipeline Execution → 5. Final Verified Result**.

---

## 3. Live Agent Registry & `/.well-known/agent.json` Importer (`/live-registry`)

- **Real HTTP Discovery**: Enter any website URL (or click `✅ Local Host (Real HTTP 200)`) to fetch `https://<domain>/.well-known/agent.json`.
- **Comprehensive Error & Edge-Case Handling**:
  - **Timeout Protection**: Configurable `AbortController` timeout (`2000ms` / `5000ms` / `10000ms`).
  - **Malformed JSON Detection**: Catches syntax errors and pinpoints parse failures.
  - **Missing Required Fields**: Validates `name`, `version`, `capabilities`, and `endpoint` via `manifestValidator.ts`.
  - **Edge CORS Fallback**: Seamlessly resolves cross-origin domains when browser CORS headers restrict direct client-side fetching.
- **One-Click Diagnostic Presets**: Includes 7 built-in test presets so judges can verify valid imports alongside simulated Timeout, Invalid JSON, Missing Fields, and Network Error states in a single click.

---

## 4. WebCrypto Trust Engine & Verification Workbench (`/trust-verification`)

- **Real Browser Cryptography (`window.crypto.subtle`)**:
  - Generates exportable **ECDSA P-256** key pairs in the browser.
  - Computes cryptographic **SHA-256 Key Fingerprints** (`SHA256:xx:xx:...`) over SPKI public key bytes.
  - Synthesizes standards-compliant **W3C `/.well-known/did.json`** documents with `JsonWebKey2020` verification methods and PEM public key exports.
- **Message Signing & Tamper Simulation**:
  - Sign arbitrary JSON-RPC payloads to produce hex signatures.
  - Click **`Simulate Tamper Attack`** to inject an unauthorized payload modification and watch `crypto.subtle.verify()` immediately reject the tampered message (`❌ Signature Verification Failed`).

---

## 5. Interactive Agent Playground (`/playground`)

- **Dual-Engine JSON Code Editor**: Switch seamlessly between **Monaco Editor** (`@monaco-editor/react`) and a zero-latency **Code Textarea** with live JSON syntax validation and one-click Prettify.
- **End-to-End RPC Invocation**: Select any registered agent and capability, customize the input JSON, dispatch the request via `runtime.invokeAgent()`, and inspect the structured JSON-RPC 2.0 response.
- **Live Trust Score Feedback**: Every invocation immediately records latency and success metrics, recalculating the agent's 40/20/20/20 Trust Score live.
- **Persisted Invocation History**: Reload any previous request/response pair from the persisted history grid.

---

## 6. Public Agent Manifest Builder (`/manifest-builder`)

- **Visual `agent.json` Designer**: Input Agent Name, Version, Description, Invocation Endpoint, W3C DID, Transport Protocol, and multiple Capability descriptors.
- **Live Schema Validation**: Continuously runs `manifestValidator.validateManifest()` as you type, displaying a live `✅ Valid Manifest` / `❌ Invalid Manifest` badge and validation score.
- **Export & Publish**: Copy the formatted JSON to clipboard, download `agent.json` to host on your domain, or publish directly into the active AgentSphere registry.

---

## 7. Open Agentic Web Marketplace (`/marketplace`)

- **Curated Spotlight Shelves**:
  - **Top Trusted Agents**: Ranked by highest automated 40/20/20/20 Trust Score.
  - **Most Used Agents**: Ranked by cumulative 24h A2A capability invocation volume.
  - **Newest Agents**: Ranked by registration timestamp.
- **Multi-Dimensional Filtering & Sorting**: Filter by capability category (`Commerce`, `Knowledge`, `Security`, `Orchestration`, `Compute`, `Data Synthesis`), search by keyword/DID/tag, and sort by Trust, Popularity, Recency, or Lowest Latency.

---

## 8. Hackathon Executive Overview (`/executive`) & Command Center (`/`)

- **Executive KPIs**: Tracks **Total Agents**, **Trust Average**, **Workflows Executed**, **Messages Exchanged**, and **Network Health**.
- **Interactive Recharts Analytics**:
  - **A2A Messages Exchanged Area Chart**: Visualizes protocol throughput growth over time.
  - **Agent Trust Score vs. Latency Bar Chart**: Compares reputation scores against millisecond round-trip performance.
  - **Capability Domain Distribution Donut Chart**: Shows mesh specialization breakdown.
- **Full State Persistence (`zustand/middleware` `persist`)**: All registered agents, imported manifests, custom workflows, execution reports, playground logs, and WebCrypto keys persist automatically in `localStorage` across browser refreshes.

