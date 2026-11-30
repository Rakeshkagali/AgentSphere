# AgentSphere — Winning 2-Minute Devpost Video Production Plan

**Total Final Video Runtime:** `01:56` (116 Seconds — optimized within the `01:45 – 02:00` target window)  
**Target Audience:** Hackathon Judges & Technical Evaluators  
**Aspect Ratio & Frame Rate:** `1920 × 1080` (16:9 Full HD) @ `60 fps`

---

## 1. Media Asset Audit (`UI Videos/` & `UI Images/`)

### 🎬 Available Video Clips in `UI Videos/` (6 Clips — Total Raw Duration: `01:56`)
| File Name | Raw Duration | File Size | Visual Content & Best Use in Edit |
| :--- | :---: | :---: | :--- |
| **`Dashboard.mp4`** | `00:17` | 16.34 MB | Command Center & Executive KPI overview, live A2A capability stream, and runtime telemetry counters. Best split between **Scene 1 (Hook)** and **Scene 8 (Closing Impact)**. |
| **`Live Agent Registry.mp4`** | `00:20` | 19.81 MB | Fetching & validating `https://<domain>/.well-known/agent.json`, testing schema validation presets, and importing live agents into the mesh. Used in **Scene 2**. |
| **`Judge Demo Mode.mp4`** | `00:17` | 17.12 MB | 1-Click automated 4-Agent Career Mesh (`Career → Resume → Learning → Interview`) animating Discovery, DID Handshake, Trust Validation, and Execution. Used in **Scene 3**. |
| **`Workflow Studio.mp4`** | `00:20` | 20.04 MB | Interactive dark-cyber **ReactFlow** DAG canvas, connecting Input/Agent/Decision/Output nodes, executing the pipeline, and inspecting chained JSON output-to-input traces. Used in **Scene 4**. |
| **`Trust Verification.mp4`** | `00:20` | 20.29 MB | Browser-native `window.crypto.subtle` ECDSA P-256 key generation, W3C `did.json` export, SHA-256 fingerprint, message signing, and live Tamper Attack failure detection. Used in **Scene 5**. |
| **`Network Visualization.mp4`** | `00:22` | 22.03 MB | Orbital SVG agent topology, live cyan packet animations across `did:web` peers, A2A frame dispatch, and JSON-RPC 2.0 wire envelope inspection. Used in **Scene 7**. |

---

### 🖼️ Available Screenshots in `UI Images/` (6 Files Audited)
| File Name | File Size | Producer Verdict | How It Is Used in the Video Edit |
| :--- | :---: | :---: | :--- |
| **`screenshot-3-dashboard.png.png`** | 585 KB | ✅ **USE (Scene 8 + Thumbnail)** | Shows the **Hackathon Executive Overview** (`9 Agents`, `99/100 Trust Average`, `46 Workflows`, `3.12M Messages`, `99.94% Health`) + Recharts Area & Bar charts. Used for **Scene 8** and as the **Devpost Video Thumbnail**. |
| **`screenshot-5-registry.png.png`** | 601 KB | ✅ **USE (Scene 2 Callout)** | Shows **Live Agent Registry** & **Open Agentic Runtime Telemetry** (`98.41% Rolling Success`, `34 A2A Invocations`). Used as a 3-second zoom-in PIP highlight at the end of **Scene 2**. |
| **`screenshot-1-workflow-studio.png.png`** | 486 KB | ✅ **USE (Scene 4 Callout)** | Shows the full 4-Agent Career Mesh wired on the **ReactFlow** canvas. Used as a clean 2-second architectural diagram freeze-frame in **Scene 4** *(crop top 40px to remove the browser back tooltip)*. |
| **`screenshot-2-trust-engine.png.png`** | 587 KB | ✅ **USE (Scene 6 Callout)** | High-res capture of the **WebCrypto Trust Engine** (`did.json`, `SHA256` fingerprint, and `ECDSA + SHA-256` workbench). Used in **Scene 6** to highlight the cryptographic proof structure. |
| **`screenshot-4-network.png.png`** | 574 KB | ✅ **USE (Scene 1 Intro & Scene 7)** | Shows the 9-node **Agent-to-Agent Communication Mesh** and `NexusPay Settlement Agent (100/100 Trust, 32ms)`. Used as the 3-second title card background in **Scene 1**. |
| **`Screenshot 2026-11-19 124817.png`** | 187 KB | ❌ **DO NOT USE (Exclude)** | **Producer QA Catch:** This is an unrelated Google OAuth authentication code screenshot with a desktop taskbar. **Exclude completely** from the video and Devpost gallery. |

---

## 2. Final Editing Storyboard Table (`0:00 – 1:56`)

| Scene Number | Media File | Start Time | End Time | Voice-over | Caption |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **Scene 1** | `UI Images/screenshot-4-network.png.png` (`0:00–0:03` Title Card) $\rightarrow$ `UI Videos/Dashboard.mp4` (clip `00:00–00:11`) | `0:00` | `0:14` | *"For thirty years, the web was built for human clicks. Today, autonomous AI agents are taking over—yet they’re stuck scraping brittle HTML or locked in closed silos. Welcome to AgentSphere: the discovery, zero-trust, and orchestration platform for the Open Agentic Web."* | **AgentSphere** — The Discovery, Zero-Trust & Orchestration Layer for the Open Agentic Web |
| **Scene 2** | `UI Videos/Live Agent Registry.mp4` (clip `00:00–00:17`) $\rightarrow$ `UI Images/screenshot-5-registry.png.png` (`0:31–0:34` Zoom Callout) | `0:14` | `0:34` | *"Any website joins the Open Agentic Web by hosting a standard `/.well-known/agent.json` manifest. In our Live Agent Registry, entering a URL fetches its live manifest over HTTP, validates required fields, schemas, and `did:web` identity, and tracks runtime latency and success rates automatically."* | **Live Agent Discovery** • `https://domain/.well-known/agent.json` • Automated Schema & SLA Validation |
| **Scene 3** | `UI Videos/Judge Demo Mode.mp4` (full clip `00:00–00:17`) | `0:34` | `0:51` | *"To see the full protocol in action, one click launches Judge Demo Mode. AgentSphere automatically provisions four specialized agents—Career, Resume, Learning, and Interview—and animates live manifest discovery, mutual DID handshakes, trust verification, and chained execution."* | **1-Click Judge Demo Mode** • Career $\rightarrow$ Resume $\rightarrow$ Learning $\rightarrow$ Interview Agent Pipeline |
| **Scene 4** | `UI Videos/Workflow Studio.mp4` (clip `00:00–00:17`) $\rightarrow$ `UI Images/screenshot-1-workflow-studio.png.png` (`1:08–1:11` Canvas Callout) | `0:51` | `1:11` | *"Inside Workflow Studio, built on ReactFlow, developers visually wire Input, Agent, Decision, and Output nodes. When executed, our topological orchestrator automatically pipes the JSON output of each agent directly into the input of the next—with full per-hop latency timelines."* | **Multi-Agent Workflow Studio** • ReactFlow DAG Builder • Automatic Output $\rightarrow$ Input Piping |
| **Scene 5** | `UI Videos/Trust Verification.mp4` (clip `00:00–00:16`) | `1:11` | `1:27` | *"How do you trust an unknown web agent? Our WebCrypto Trust Engine uses browser-native `crypto.subtle` to generate ECDSA P-256 key pairs, SHA-256 fingerprints, and W3C `did.json` documents. Signing payloads is instant—and if an attacker tampers with a single byte, verification immediately fails."* | **WebCrypto Trust Engine** • `window.crypto.subtle` ECDSA P-256 • W3C `did:web` & Tamper Detection |
| **Scene 6** | `UI Images/screenshot-2-trust-engine.png.png` (`1:27–1:33` Slow Ken Burns Zoom) | `1:27` | `1:33` | *"Every agent’s reputation is continuously recalculated from live telemetry: 40% success rate, 20% latency, 20% uptime, and 20% schema validation."* | **Automated Trust Formula** • 40% Success Rate \| 20% Latency \| 20% Uptime \| 20% Validation |
| **Scene 7** | `UI Videos/Network Visualization.mp4` (clip `00:02–00:16`) | `1:33` | `1:47` | *"In our Network Visualizer, you can inspect live peer-to-peer A2A channels across all nine sovereign nodes, dispatch signed JSON-RPC frames across domains, and inspect wire envelopes in real time."* | **A2A Communication Mesh** • Live Peer-to-Peer Topology & JSON-RPC 2.0 Wire Inspector |
| **Scene 8** | `UI Images/screenshot-3-dashboard.png.png` (`1:47–1:52` Recharts Zoom) $\rightarrow$ `UI Videos/Dashboard.mp4` (clip `00:12–00:17` Outro) | `1:47` | `1:56` | *"With Recharts executive analytics, an Agent Marketplace, and full local persistence, AgentSphere turns every website into a verifiable node in a global intelligence mesh. Thank you!"* | **AgentSphere v3.0** — Turning Every Website into a Verifiable Autonomous Agent Node |

---

## 3. Scene-by-Scene Transitions & Visual Direction

- **Scene 1 (`0:00 – 0:14`)**:
  - **Visual Direction**: Open on `screenshot-4-network.png.png` with a 15% dark vignette and a bold center title overlay (`AgentSphere — Open Agentic Web Orchestrator`). At `0:03`, use a **0.4s Cross-Dissolve** into `Dashboard.mp4` (`00:00–00:11`).
- **Scene 2 (`0:14 – 0:34`)**:
  - **Transition**: **0.3s Smooth Whip-Slide Left**.
  - **Visual Direction**: Play `Live Agent Registry.mp4` (`00:00–00:17`). At `0:31`, cut to `screenshot-5-registry.png.png` with a **1.08x slow zoom** focused on the middle `Open Agentic Runtime Telemetry` panel (`98.41% Rolling Success`, `34 A2A Invocations`).
- **Scene 3 (`0:34 – 0:51`)**:
  - **Transition**: **0.3s Flash-Glow Cut** (synced to the click on the orange `Judge Demo Mode` button).
  - **Visual Direction**: Play the full 17 seconds of `Judge Demo Mode.mp4` showing all 5 phases lighting up emerald green.
- **Scene 4 (`0:51 – 1:11`)**:
  - **Transition**: **0.4s Morph / Dissolve** from the Judge Demo Modal into `Workflow Studio.mp4` (`00:00–00:17`).
  - **Visual Direction**: At `1:08`, cut to `screenshot-1-workflow-studio.png.png` (cropped 40px from top) with a subtle highlight box around the 4 connected Agent Nodes on the ReactFlow canvas.
- **Scene 5 (`1:11 – 1:27`)**:
  - **Transition**: **0.3s Clean Cut**.
  - **Visual Direction**: Play `Trust Verification.mp4` (`00:00–00:16`). Add a subtle 1.15x zoom-in on the right-hand card when the red Tamper Attack alert appears.
- **Scene 6 (`1:27 – 1:33`)**:
  - **Transition**: **0.3s Cross-Dissolve** into `screenshot-2-trust-engine.png.png`.
  - **Visual Direction**: Apply a slow Ken Burns pan across the `Generated /.well-known/did.json` and `SHA256` fingerprint while displaying the 40/20/20/20 Trust Score formula callout graphic.
- **Scene 7 (`1:33 – 1:47`)**:
  - **Transition**: **0.3s Wipe Right** into `Network Visualization.mp4` (trimmed `00:02–00:16` for peak action).
  - **Visual Direction**: Highlight the glowing orbital mesh nodes and the `A2A Wire Frame Inspector` on the right.
- **Scene 8 (`1:47 – 1:56`)**:
  - **Transition**: **0.4s Cross-Dissolve** into `screenshot-3-dashboard.png.png` (`1:47–1:52`) showcasing the **Hackathon Executive Overview** Recharts graphs (`3.12M Messages Exchanged`, `99/100 Trust Average`), then dissolve into the final 4 seconds of `Dashboard.mp4` (`00:12–00:17`) with the closing title card and GitHub/Live Demo URLs.

---

## 4. Final Complete AI Voice-Over Narration Script

*(Copy and paste directly into ElevenLabs, OpenAI Voice Engine, or Murf.ai — recommended voice: "Adam" or "Brian", Stability 65%, Clarity 80%, Speed 1.03x — yields exactly `01:56`)*

> For thirty years, the web was built for human clicks. Today, autonomous AI agents are taking over—yet they’re stuck scraping brittle HTML or locked in closed silos. Welcome to AgentSphere: the discovery, zero-trust, and orchestration platform for the Open Agentic Web.
>
> Any website joins the Open Agentic Web by hosting a standard well-known `agent.json` manifest. In our Live Agent Registry, entering a URL fetches its live manifest over HTTP, validates required fields, schemas, and `did:web` identity, and tracks runtime latency and success rates automatically.
>
> To see the full protocol in action, one click launches Judge Demo Mode. AgentSphere automatically provisions four specialized agents—Career, Resume, Learning, and Interview—and animates live manifest discovery, mutual DID handshakes, trust verification, and chained execution.
>
> Inside Workflow Studio, built on ReactFlow, developers visually wire Input, Agent, Decision, and Output nodes. When executed, our topological orchestrator automatically pipes the JSON output of each agent directly into the input of the next—with full per-hop latency timelines.
>
> How do you trust an unknown web agent? Our WebCrypto Trust Engine uses browser-native `crypto.subtle` to generate ECDSA P-256 key pairs, SHA-256 fingerprints, and W3C `did.json` documents. Signing payloads is instant—and if an attacker tampers with a single byte, verification immediately fails.
>
> Every agent’s reputation is continuously recalculated from live telemetry: 40% success rate, 20% latency, 20% uptime, and 20% schema validation.
>
> In our Network Visualizer, you can inspect live peer-to-peer A2A channels across all nine sovereign nodes, dispatch signed JSON-RPC frames across domains, and inspect wire envelopes in real time.
>
> With Recharts executive analytics, an Agent Marketplace, and full local persistence, AgentSphere turns every website into a verifiable node in a global intelligence mesh. Thank you!

---

## 5. Complete `.SRT` Subtitle Script

```srt
1
00:00:00,000 --> 00:00:05,500
For thirty years, the web was built for human clicks.
Today, autonomous AI agents are taking over—

2
00:00:05,500 --> 00:00:09,500
yet they're stuck scraping brittle HTML
or locked in closed silos.

3
00:00:09,500 --> 00:00:14,000
Welcome to AgentSphere: the discovery, zero-trust,
and orchestration platform for the Open Agentic Web.

4
00:00:14,000 --> 00:00:20,000
Any website joins the Open Agentic Web by hosting
a standard /.well-known/agent.json manifest.

5
00:00:20,000 --> 00:00:27,500
In our Live Agent Registry, entering a URL fetches its live
manifest over HTTP and validates schemas and did:web identity,

6
00:00:27,500 --> 00:00:34,000
while tracking runtime latency and rolling
success rates automatically.

7
00:00:34,000 --> 00:00:39,500
To see the full protocol in action,
one click launches Judge Demo Mode.

8
00:00:39,500 --> 00:00:45,500
AgentSphere automatically provisions four specialized agents—
Career, Resume, Learning, and Interview—

9
00:00:45,500 --> 00:00:51,000
and animates live discovery, mutual DID handshakes,
trust validation, and chained execution.

10
00:00:51,000 --> 00:00:58,000
Inside Workflow Studio, built on ReactFlow, developers visually
wire Input, Agent, Decision, and Output nodes.

11
00:00:58,000 --> 00:01:05,500
When executed, our topological orchestrator automatically pipes
the JSON output of each agent directly into the next,

12
00:01:05,500 --> 00:01:11,000
complete with per-hop latency timelines
and full payload traceability.

13
00:01:11,000 --> 00:01:18,000
How do you trust an unknown web agent? Our WebCrypto Trust Engine
uses browser-native crypto.subtle to generate ECDSA P-256 keys,

14
00:01:18,000 --> 00:01:22,500
SHA-256 fingerprints, and W3C did.json documents.

15
00:01:22,500 --> 00:01:27,000
Signing payloads is instant—and if an attacker tampers with
a single byte, verification immediately fails.

16
00:01:27,000 --> 00:01:33,000
Every agent's reputation is continuously recalculated:
40% success rate, 20% latency, 20% uptime, and 20% validation.

17
00:01:33,000 --> 00:01:40,500
In our Network Visualizer, inspect live peer-to-peer A2A channels
across all nine sovereign nodes,

18
00:01:40,500 --> 00:01:47,000
dispatch signed JSON-RPC frames across domains,
and inspect wire envelopes in real time.

19
00:01:47,000 --> 00:01:52,500
With Recharts executive analytics, an Agent Marketplace,
and full local persistence,

20
00:01:52,500 --> 00:01:56,000
AgentSphere turns every website into a verifiable node
in a global intelligence mesh. Thank you!
```

---

## 6. Recommended Background Music Style & Audio Mixing

- **Genre & Vibe:** **Modern Ambient Cyber-Tech / Melodic Synthwave Pulse** (think Stripe Keynote, Linear Product Launch, or Vercel Ship background tracks—clean, futuristic, optimistic, and driving without distracting vocals).
- **Tempo:** `108 – 116 BPM` (provides forward momentum during the ReactFlow orchestration and Judge Demo scenes).
- **Instrumentation:** Warm analog sub-bass pad, crisp muted arpeggiated synth plucks, and a soft electronic kick that enters at `0:14` when **Live Agent Registry** begins.
- **Audio Mixing & Ducking Levels:**
  - **AI Voice-Over Track:** Normalize peak to `-1.5 dB` (loudness target `-14 LUFS`).
  - **Background Music Track:** Set to `-12 dB` during the `0:00–0:02` intro hit, duck down to **`-22 dB`** underneath all narration (`0:02–1:53`), and swell back up to `-10 dB` for the final logo tail (`1:53–1:56`).
  - **Subtle UI Sound Effects (Optional Polish):** Add a soft `-18 dB` digital "whoosh" on scene transitions and a crisp chime at `0:34` when clicking **`Judge Demo Mode`**.

---

## 7. Devpost Video Thumbnail Recommendation

- **Primary Base Image:** Use **`UI Images/screenshot-3-dashboard.png.png`** (*Hackathon Executive Overview*) OR a 50/50 diagonal split of **`screenshot-3-dashboard.png.png`** (right side showing `99/100 Trust`, `3.12M Messages`, and glowing emerald/indigo Recharts) and **`screenshot-1-workflow-studio.png.png`** (left side showing the 4-Agent ReactFlow DAG).
- **Why This Converts Judges:** `screenshot-3-dashboard.png.png` immediately communicates high-craft SaaS polish, real quantitative scale (`9 Agents`, `99/100 Trust Average`, `3.12M Messages Exchanged`, `99.94% Network Health`), and colorful data visualizations even at small thumbnail preview sizes (`320 × 180` on Devpost project cards).
- **Thumbnail Overlay Design:**
  - **Top-Left Pill Badge:** `🌐 OPEN AGENTIC WEB PLATFORM` (Cyan/Indigo gradient pill)
  - **Main Bold Title (Bottom-Left, 72pt Inter ExtraBold White):** `AgentSphere`
  - **Subtitle Tagline (32pt Cyan/Emerald):** `Discover • Verify (did:web) • Orchestrate Multi-Agent Workflows`

