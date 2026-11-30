# AgentSphere — Quickstart & Deployment Guide

Get **AgentSphere** running locally in under 60 seconds or deploy to Vercel in one command.

---

## 1. Prerequisites

- **Node.js**: `v18.18.0+` (verified on `v20.x`, `v22.x`, and `v25.x`)
- **npm**: `v9.0.0+`
- Modern web browser with WebCrypto (`window.crypto.subtle`) support (Chrome, Edge, Firefox, Safari)

---

## 2. Local Development Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Vite Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

3. **Run TypeScript Typecheck & Linter**:
   ```bash
   npm run lint
   ```

4. **Build & Preview Production Bundle**:
   ```bash
   npm run build
   npm run preview
   ```

---

## 3. Guided Walkthrough of Key Features

### Step 1: Run the 1-Click Judge Demo
- Click **`Judge Demo Mode`** in the top-right header bar.
- Watch the 4 autonomous agents (**Career Agent → Resume Agent → Learning Agent → Interview Agent**) automatically register, handshake, validate trust scores, and execute their chained workflow.
- Click **`Inspect in Workflow Studio`** when the animation finishes.

### Step 2: Orchestrate Agents in Workflow Studio (`/workflow-studio`)
- On the **ReactFlow** canvas, click any node to inspect or edit its properties in the toolbar.
- Click **`Execute Workflow`** to watch live step-by-step execution and inspect the **Upstream Input Received** vs. **Agent Stage Output** for every hop.

### Step 3: Import a Live `/.well-known/agent.json` Manifest (`/live-registry`)
- Navigate to **Live Agent Registry** (`/live-registry`).
- Click the **`✅ Local Host (Real HTTP 200)`** preset button to fetch the live manifest hosted at `http://localhost:5173/.well-known/agent.json`, or enter any domain (e.g., `https://openai.com` or `https://stripe.com`) and click **`Discover & Validate Agent`**.

### Step 4: Sign & Verify Payloads with WebCrypto (`/trust-verification`)
- Navigate to **Trust Verification** (`/trust-verification`).
- Click **`Generate Key Pair`** to create a fresh ECDSA P-256 identity and `did.json` document.
- Click **`Sign Message`**, then click **`Simulate Tamper Attack`** to verify cryptographic tamper detection.

---

## 4. Deploying to Vercel

AgentSphere includes a pre-configured [vercel.json](./vercel.json) with SPA deep-link rewrites and CORS headers for `/.well-known/agent.json` and `/.well-known/did.json`.

### Deploy via Vercel CLI:
```bash
npm install -g vercel
vercel login
vercel --prod
```

### Verify Deployed Endpoints:
- **Application UI**: `https://<your-project>.vercel.app`
- **Public Agent Manifest**: `https://<your-project>.vercel.app/.well-known/agent.json`
- **Public W3C DID Document**: `https://<your-project>.vercel.app/.well-known/did.json`

---

## 5. Resetting Persisted Demo State

AgentSphere persists all custom agents, workflows, and telemetry in `localStorage` (`agentsphere-open-web-storage-v1`). To reset back to the clean factory baseline at any time:
- Navigate to **Executive Overview** (`/executive`) and click **`Reset Demo State`** in the top-right header.

