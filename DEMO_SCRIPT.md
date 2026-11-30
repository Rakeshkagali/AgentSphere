# AgentSphere — 2-Minute Hackathon Pitch & Demo Script

**Total Runtime:** `2:00` (120 seconds)  
**Starting Screen:** Open AgentSphere on `/executive` (**Executive Overview**) with the browser in full-screen (`F11`).

---

## 0:00 – 0:15 | The Problem (15 Seconds)

### 🖥️ Screen & Exact Clicks
1. **Start on:** **Executive Overview (`/executive`)** showing the 5 KPI cards and live Recharts telemetry.
2. **At `0:08`:** Click **Network Visualization (`/network`)** in the left sidebar so the animated SVG agent mesh and flowing cyan packets fill the screen.

### 🎙️ Exact Narration
> *"For thirty years, the web was built for human clicks. Today, AI agents are taking over—yet when agents interact across websites, they’re stuck scraping brittle HTML or locked inside closed silos. There is no standard way to discover an agent on a domain, verify its cryptographic identity, or chain agents together. Welcome to **AgentSphere**—the discovery, zero-trust, and orchestration layer for the Open Agentic Web."*

---

## 0:15 – 0:45 | Live Agent Discovery & Manifest Validation (30 Seconds)

### 🖥️ Screen & Exact Clicks
1. **At `0:15`:** Click **Live Agent Registry (`/live-registry`)** in the left sidebar.
2. **At `0:20`:** Point to the URL input bar (`https://openai.com/.well-known/agent.json`) and click the green preset button **`✅ Local Host (Real HTTP 200)`**.
3. **At `0:25`:** Highlight the **`✅ Valid Manifest (Validation Score: 100/100)`** badge, the extracted **W3C `did:web`**, **Capabilities**, and the **Raw `/.well-known/agent.json` Payload** on the right.
4. **At `0:34`:** Click **`❌ Test Missing Fields`** to briefly flash the red schema validator diagnostics (`[MISSING_REQUIRED] version, capabilities, endpoint`), then click **`✅ stripe.com`** so it auto-imports into the registry.
5. **At `0:40`:** Click **Manifest Builder (`/manifest-builder`)** in the sidebar to briefly show how any website owner can generate and download their own `agent.json` in one click.

### 🎙️ Exact Narration
> *"How does a website join the Open Agentic Web? By hosting a standardized `/.well-known/agent.json` manifest. In our **Live Agent Registry**, we enter any domain and fetch its live manifest over HTTP. Our validator inspects required fields, input-output schemas, and W3C `did:web` identity—catching missing fields, bad JSON, or timeouts automatically. Valid agents are registered on the spot, and with our **Manifest Builder**, any developer can generate and download a compliant `agent.json` in seconds."*

---

## 0:45 – 1:15 | Multi-Agent Workflow Orchestration (30 Seconds)

### 🖥️ Screen & Exact Clicks
1. **At `0:45`:** Click the glowing orange **`Judge Demo Mode`** button in the top-right header bar.
2. **At `0:48`:** Let the **Autonomous 4-Agent Hackathon Demo Modal** animate through Phases 1 to 5 (**Manifest Discovery → Mutual DID Handshake → Automated Trust Validation → Pipeline Execution → Final Result**) for **Career Agent → Resume Agent → Learning Agent → Interview Agent**.
3. **At `0:58`:** Click **`Inspect in Workflow Studio`** in the modal footer (this opens `/workflow-studio` with the 4-agent pipeline loaded on the **ReactFlow** canvas).
4. **At `1:03`:** Drag one of the **Agent Nodes** slightly on the canvas to show live ReactFlow interactivity, then click **`Execute Workflow`** in the top-right corner.
5. **At `1:09`:** Scroll down to the **Execution Timeline** and click **Step 2 (`Resume Agent`)** to show the side-by-side **Upstream Input Received** and **Agent Stage Output (Piped to Next Node)**.

### 🎙️ Exact Narration
> *"Discovery is just step one—the real magic is orchestration. Watch our **1-Click Judge Demo Mode**: AgentSphere automatically provisions a **Career Agent**, **Resume Agent**, **Learning Agent**, and **Interview Agent**, performs mutual DID handshakes, and chains them together. Inside **Workflow Studio**, built on ReactFlow, you can visually wire Input, Agent, Decision, and Output nodes. When we click **Execute Workflow**, the JSON output of each agent automatically pipes into the input of the next agent—complete with per-hop latency timelines and full payload traceability."*

---

## 1:15 – 1:45 | WebCrypto Trust Verification & Automated Scoring (30 Seconds)

### 🖥️ Screen & Exact Clicks
1. **At `1:15`:** Click **Trust Verification (`/trust-verification`)** in the left sidebar.
2. **At `1:19`:** Click **`Generate Key Pair`** in the top card—point to the generated **SHA-256 Fingerprint**, the **W3C `/.well-known/did.json`** document on the left, and the **SPKI Public Key**.
3. **At `1:27`:** In the right card, click **`Sign Message`** (shows green `✅ Cryptographic Signature Verified`), then immediately click **`Simulate Tamper Attack`**.
4. **At `1:33`:** Point to the red alert banner: **`❌ Signature Verification Failed — Payload Tampering or Key Mismatch!`**.
5. **At `1:38`:** Click **Trust Center (`/trust`)** in the sidebar and click **`Run Live Mesh Telemetry Probe`** to show the 4-pillar progress bars (**40% Success Rate • 20% Latency • 20% Uptime • 20% Validation**) updating live.

### 🎙️ Exact Narration
> *"How do you trust an autonomous agent you’ve never met? With real cryptography, not static badges. Our **WebCrypto Trust Engine** uses browser-native `crypto.subtle` to generate ECDSA P-256 key pairs and W3C `did.json` documents. We can sign any A2A payload—and if an attacker tampers with even a single byte, signature verification immediately fails. Better yet, our **Trust Center** continuously recalculates every agent’s reputation from live telemetry: 40% success rate, 20% latency, 20% uptime, and 20% schema validation."*

---

## 1:45 – 2:00 | Vision & Impact (15 Seconds)

### 🖥️ Screen & Exact Clicks
1. **At `1:45`:** Click **Agent Marketplace (`/marketplace`)** in the sidebar to show the **Top Trusted**, **Most Used**, and **Newest** agent shelves.
2. **At `1:52`:** Click **Executive Overview (`/executive`)** to finish on the high-level Recharts analytics dashboard.

### 🎙️ Exact Narration
> *"With our **Agent Marketplace**, full local-storage persistence, and zero-trust protocol standards, **AgentSphere** turns every website on earth into a discoverable, verifiable node in a global intelligence mesh. We aren't just building an app—we’re building the infrastructure for the Open Agentic Web. Thank you!"*

