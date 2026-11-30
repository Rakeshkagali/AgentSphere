# AgentSphere — Hackathon Judge Screenshot Capture Checklist

**Recommended Capture Resolution:** `1920 × 1080` (16:9 Desktop, 100% browser zoom, Full-Screen `F11`)  
**Ranking Order:** Ranked `#1` (Highest Visual & Technical Impact — use as Devpost Hero/Cover Image) to `#10`.

---

## Rank #1 (Hero Shot): Multi-Agent Workflow Studio — Executed ReactFlow Pipeline & Chained I/O Trace
- **Route:** `/workflow-studio`
- **How to Stage:**
  1. First run **Judge Demo Mode** so the 4-Agent Career Pipeline (`Candidate Profile Input → 1. Career Agent → 2. Resume Agent → 3. Learning Agent → 4. Interview Agent → Verified Career Offer Package`) is loaded onto the canvas.
  2. Click **`Execute Workflow`** and wait ~1.5 seconds until every node on the ReactFlow canvas glows green with `CheckCircle2` completion badges and millisecond durations.
  3. Click **Step 2 (`2. Resume Agent`)** in the **Execution Timeline** below the canvas.
- **What Must Be Visible:**
  - The dark-cyber **ReactFlow** canvas with glowing emerald completed nodes, animated edges, and the color-coded MiniMap in the bottom right.
  - The **Execution Timeline** on the bottom-left showing per-stage millisecond durations (`Total: ~180ms`).
  - The side-by-side **Upstream Input Received** vs. **Agent Stage Output (Piped to Next Node)** proving real multi-agent output-to-input chaining.

---

## Rank #2: 1-Click Judge Demo Mode — 4-Agent Autonomous Orchestration Overlay
- **Route:** Global Header $\rightarrow$ Click **`Judge Demo Mode`**
- **How to Stage:**
  1. Click the orange **`Judge Demo Mode`** button in the top navigation bar.
  2. Wait ~2.5 seconds for all 5 protocol phases at the top of the modal to reach **`5. Final Verified Result`** with green checkmarks.
- **What Must Be Visible:**
  - All 5 completed protocol stepper cards (**1. Manifest Discovery → 2. Mutual DID Handshake → 3. Automated Trust Validation → 4. Multi-Agent Pipeline Execution → 5. Final Verified Result**).
  - All 4 provisioned agent cards (**Career Agent**, **Resume Agent**, **Learning Agent**, **Interview Agent**) showing their green `Trust 99` badges and synthesized stage outputs.
  - The **Final Chained Output JSON** block at the bottom of the modal.

---

## Rank #3: WebCrypto Trust Engine — Live Tamper Attack Detection (`crypto.subtle`)
- **Route:** `/trust-verification`
- **How to Stage:**
  1. Navigate to **Trust Verification** (`/trust-verification`).
  2. Ensure an ECDSA P-256 key pair is generated at the top (showing the `SHA256:...` fingerprint).
  3. Click **`Sign Message`**, then click **`Simulate Tamper Attack`**.
- **What Must Be Visible:**
  - Left column: The generated W3C **`/.well-known/did.json`** document (`JsonWebKey2020`) and **Exported Public Key (SPKI PEM)**.
  - Right column: The signed JSON payload, the 64-byte **Generated Hex Signature**, the tampered message (`/* tampered */`), and the bright rose alert banner: **`❌ Signature Verification Failed — Payload Tampering or Key Mismatch! (crypto.subtle.verify())`**.

---

## Rank #4: Hackathon Executive Overview — Recharts Telemetry & KPI Command Center
- **Route:** `/executive`
- **How to Stage:**
  1. Run at least 1 workflow in Workflow Studio or Judge Demo Mode first so the **Recent Multi-Agent Workflow Executions** list is populated.
  2. Navigate to **Executive Overview** (`/executive`).
- **What Must Be Visible:**
  - All 5 executive KPI cards across the top (**Total Agents**, **Trust Average**, **Workflows Executed**, **Messages Exchanged**, **Network Health**).
  - The purple gradient **A2A Messages Exchanged & Workflow Throughput AreaChart** on the left.
  - The dual-series **Agent Trust Score vs. Latency BarChart** on the right.
  - The **Capability Domain Distribution Donut Chart** and **Recent Multi-Agent Workflow Executions** feed at the bottom.

---

## Rank #5: Live Agent Registry — Real HTTP `/.well-known/agent.json` Discovery & Validation
- **Route:** `/live-registry`
- **How to Stage:**
  1. Navigate to **Live Agent Registry** (`/live-registry`).
  2. Click the green **`✅ Local Host (Real HTTP 200)`** or **`✅ stripe.com`** preset button.
- **What Must Be Visible:**
  - The URL discovery bar and the 7 diagnostic preset buttons (`Local Host`, `stripe.com`, `github.com`, `Test Missing Fields`, `Test Invalid JSON`, `Test Timeout`, `Test Network Error`).
  - The **`✅ Valid Manifest`** header with **`Validation Score: 100/100`** and **`Registered in AgentSphere`** badge.
  - The extracted **Name**, **Version**, **DID (`did:web:...`)**, **Endpoint**, and **Declared Capabilities** on the left, paired with the **Raw `/.well-known/agent.json` Payload** on the right.

---

## Rank #6: Interactive Agent Topology — Animated A2A Packet Mesh & Wire Frame Inspector
- **Route:** `/network`
- **How to Stage:**
  1. Navigate to **Network Visualization** (`/network`).
  2. Select two different domains in the top simulator bar and click **`Dispatch A2A Frame`**.
  3. Click the central **`SentinelGuard Zero-Trust Auditor`** node on the SVG canvas so its glowing halo and connected edges highlight.
- **What Must Be Visible:**
  - The green confirmation toast (`✓ Dispatched A2A frame...`) in the top simulator bar.
  - The dark SVG orbital coordinate canvas with glowing nodes, trust score badges (`99`, `98`), protocol edge labels, and animated cyan packets flowing between agents.
  - The **Selected Mesh Node Inspector** and **A2A Wire Frame Inspector** (showing the JSON-RPC 2.0 envelope) in the right column.

---

## Rank #7: Interactive Agent Playground — Dual-Pane Monaco Editor & Live Trust Recalculation
- **Route:** `/playground`
- **How to Stage:**
  1. Navigate to **Agent Playground** (`/playground`).
  2. Select **`NexusPay Settlement Agent`** and capability **`commerce.atomic_escrow`**.
  3. Click **`Send Request`** (and optionally toggle **`Monaco Editor`** in the editor toolbar).
- **What Must Be Visible:**
  - Top selector bar showing the target agent, capability slug, `POST` endpoint URL, and W3C DID.
  - Left pane: **Request JSON Payload** with the green `Valid JSON` badge.
  - Right pane: **Response JSON Output** showing the `VERIFIED_EXECUTION` receipt, `zkAttestationHash`, and green latency/validation pills.
  - The green **Live Trust Automation Updated** banner below the editors and the **Persisted Playground Invocation History** cards.

---

## Rank #8: Automated Trust & Reputation Center — 40/20/20/20 Formula Matrices
- **Route:** `/trust`
- **How to Stage:**
  1. Navigate to **Trust Center** (`/trust`).
  2. Click **`Run Live Mesh Telemetry Probe`** in the top-right corner so the audit ledger records fresh live probe deltas.
- **What Must Be Visible:**
  - The 4 formula weight banner cards across the top (**40% Success Rate**, **20% Response Latency**, **20% Availability Uptime**, **20% Manifest Validation**).
  - The grid of **Multi-Pillar Agent Trust Matrices** (`TrustScoreCard`s) showing exact weighted point contributions (e.g., `99.96% (40.0/40 pts)`, `32ms (19.8/20 pts)`).
  - The **Live Trust Recalculation & Audit Ledger** table at the bottom.

---

## Rank #9: Open Agentic Web Marketplace — Ranked Spotlight Shelves
- **Route:** `/marketplace`
- **How to Stage:**
  1. Navigate to **Agent Marketplace** (`/marketplace`).
  2. Ensure the 3 spotlight shelves at the top and the ranked agent cards below are in view.
- **What Must Be Visible:**
  - The 3 side-by-side spotlight shelves: **Top Trusted Agents (`#1`, `#2`, `#3`)**, **Most Used Agents (by A2A call volume)**, and **Newest Agents**.
  - The category filter bar (`All`, `Commerce`, `Knowledge`, `Security`, `Orchestration`, `Compute`, `Data Synthesis`) and the **Rank by: Trust Ranking (Highest Score)** selector.
  - The detailed `AgentCard` grid below.

---

## Rank #10: Public Agent Manifest Builder & Schema Validator Error Diagnostics
- **Route:** `/manifest-builder`
- **How to Stage:**
  1. Navigate to **Manifest Builder** (`/manifest-builder`).
  2. Ensure the sample `NovaCommerce Checkout Agent` with 2 capabilities is populated.
- **What Must Be Visible:**
  - Left column: The interactive metadata and capability builder form with the green **`✅ Valid Manifest`** badge.
  - Right column: The live **`/.well-known/agent.json` Preview**, the **`Validation Score: 100/100`** box, the **`Copy JSON`** and **`Download agent.json`** buttons at the top, and the **`Register Generated Manifest into AgentSphere`** CTA button at the bottom.

