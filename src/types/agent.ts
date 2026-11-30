export type AgentStatus = 'online' | 'busy' | 'degraded' | 'offline';

export type TrustTier =
  | 'verified-sovereign'
  | 'enterprise-trusted'
  | 'community-audited'
  | 'unverified';

export type AgentProtocol =
  | 'A2A-v1.4'
  | 'MCP-2.0'
  | 'OpenAgent-RPC'
  | 'GraphQL-Mesh';

export type CapabilityCategory =
  | 'Commerce'
  | 'Data Synthesis'
  | 'Security'
  | 'Orchestration'
  | 'Knowledge'
  | 'Compute';

export interface AgentCapability {
  id: string;
  name: string;
  slug: string;
  category: CapabilityCategory;
  description: string;
  inputSchema: string;
  outputSchema: string;
  avgLatencyMs: number;
  costPerCall: string;
  verified: boolean;
}

export interface TrustFormulaBreakdown {
  successRateComponent: number; // 40% weight (0-40)
  latencyComponent: number; // 20% weight (0-20)
  uptimeComponent: number; // 20% weight (0-20)
  validationComponent: number; // 20% weight (0-20)
  rawSuccessScore: number; // 0-100
  rawLatencyScore: number; // 0-100
  rawUptimeScore: number; // 0-100
  rawValidationScore: number; // 0-100
}

export interface TrustMetrics {
  overallScore: number; // 0 - 100 calculated from 40/20/20/20 formula
  tier: TrustTier;
  cryptographicIdentity: number; // 0 - 100
  slaReliability: number; // 0 - 100
  peerEndorsements: number; // count
  schemaCompliance: number; // 0 - 100
  securityAuditScore: number; // 0 - 100
  validationStatus: 'valid' | 'warnings' | 'invalid';
  validationScore: number; // 0 - 100
  formulaBreakdown?: TrustFormulaBreakdown;
  lastAuditedAt: string;
  attestationHash: string;
}

export interface AgentTelemetry {
  totalInteractions: number;
  successRatePct: number;
  avgLatencyMs: number;
  uptimePct: number;
  activePeers: number;
}

export interface AgentNode {
  id: string;
  did: string;
  name: string;
  handle: string;
  domain: string;
  endpoint: string;
  provider: string;
  avatarGradient: string;
  description: string;
  version: string;
  protocol: AgentProtocol;
  manifestUrl: string;
  status: AgentStatus;
  primaryCategory: CapabilityCategory;
  capabilities: AgentCapability[];
  trust: TrustMetrics;
  telemetry: AgentTelemetry;
  registeredAt: string;
  tags: string[];
  coordinates: {
    x: number;
    y: number;
  };
}

export interface AgentConnection {
  id: string;
  sourceAgentId: string;
  targetAgentId: string;
  capabilitySlug: string;
  protocol: AgentProtocol;
  messagesPerMin: number;
  latencyMs: number;
  trustWeight: number;
  status: 'active' | 'handshaking' | 'idle';
  lastPayloadSummary: string;
}

export interface TrustAuditEvent {
  id: string;
  agentId: string;
  agentName: string;
  timestamp: string;
  eventType:
    | 'attestation'
    | 'handshake_verified'
    | 'sla_check'
    | 'capability_exchange'
    | 'endorsement'
    | 'manifest_imported'
    | 'workflow_executed'
    | 'webcrypto_signature';
  summary: string;
  scoreDelta: number;
  verifierDid: string;
}

export interface NewAgentRegistrationPayload {
  name: string;
  domain: string;
  endpoint?: string;
  provider: string;
  description: string;
  protocol: AgentProtocol;
  primaryCategory: CapabilityCategory;
  capabilityName: string;
  capabilityDescription: string;
}

/**
 * Public /.well-known/agent.json Manifest Specification
 */
export interface PublicCapabilityDescriptor {
  name: string;
  slug?: string;
  category?: CapabilityCategory;
  description?: string;
  inputSchema?: string | Record<string, unknown>;
  outputSchema?: string | Record<string, unknown>;
  avgLatencyMs?: number;
  costPerCall?: string;
}

export interface PublicAgentManifest {
  name: string;
  version: string;
  description?: string;
  did?: string;
  endpoint: string;
  protocol?: AgentProtocol;
  provider?: string;
  capabilities: Array<string | PublicCapabilityDescriptor>;
}

export interface ValidationIssue {
  field: string;
  code:
    | 'MISSING_REQUIRED'
    | 'INVALID_TYPE'
    | 'INVALID_FORMAT'
    | 'EMPTY_VALUE'
    | 'RECOMMENDATION';
  message: string;
  severity: 'error' | 'warning';
}

export interface ValidationResult {
  isValid: boolean;
  statusBadge: '✅ Valid Manifest' | '❌ Invalid Manifest';
  validationScore: number; // 0 - 100
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  normalizedManifest: PublicAgentManifest | null;
  checkedAt: string;
}

/**
 * FEATURE 1 & 2: Multi-Agent Workflow Orchestrator & ReactFlow Node Types
 */
export type WorkflowNodeKind =
  | 'inputNode'
  | 'agentNode'
  | 'decisionNode'
  | 'outputNode';

export interface WorkflowNodeData {
  label: string;
  kind: WorkflowNodeKind;
  agentId?: string;
  agentName?: string;
  agentDomain?: string;
  capabilitySlug?: string;
  trustScore?: number;
  initialPayloadJson?: string;
  conditionExpression?: string;
  executionStatus?: 'idle' | 'running' | 'completed' | 'failed';
  lastDurationMs?: number;
}

export interface WorkflowStepTrace {
  stepIndex: number;
  nodeId: string;
  nodeKind: WorkflowNodeKind;
  nodeLabel: string;
  agentId?: string;
  agentName?: string;
  agentDid?: string;
  capabilitySlug?: string;
  startedAt: string;
  durationMs: number;
  status: 'completed' | 'skipped' | 'failed';
  inputPayload: Record<string, unknown>;
  outputPayload: Record<string, unknown>;
  handshakeToken?: string;
  trustScoreAtExecution?: number;
}

export interface WorkflowExecutionReport {
  executionId: string;
  workflowId: string;
  workflowName: string;
  startedAt: string;
  completedAt: string;
  totalDurationMs: number;
  status: 'completed' | 'failed';
  steps: WorkflowStepTrace[];
  finalOutput: Record<string, unknown>;
}

export interface SavedWorkflow {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  nodes: Array<{
    id: string;
    type: WorkflowNodeKind;
    position: { x: number; y: number };
    data: WorkflowNodeData;
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    animated?: boolean;
  }>;
}

/**
 * FEATURE 3: WebCrypto Trust Engine Types
 */
export interface StoredCryptoIdentity {
  id: string;
  label: string;
  did: string;
  algorithm: string;
  createdAt: string;
  fingerprint: string;
  publicKeyJwk: JsonWebKey;
  privateKeyJwk: JsonWebKey;
  publicKeyPem: string;
  didDocumentJson: string;
}

export interface SignedMessageRecord {
  id: string;
  identityId: string;
  signerDid: string;
  fingerprint: string;
  message: string;
  signatureHex: string;
  signedAt: string;
  verified?: boolean;
}

/**
 * FEATURE 4: Playground & Imported Manifest History for Persistence
 */
export interface PlaygroundHistoryEntry {
  id: string;
  timestamp: string;
  agentId: string;
  agentName: string;
  capabilitySlug: string;
  latencyMs: number;
  httpStatus: number;
  success: boolean;
  requestJson: string;
  responseJson: string;
}

export interface ImportedManifestRecord {
  id: string;
  domain: string;
  manifestUrl: string;
  importedAt: string;
  validationScore: number;
  manifest: PublicAgentManifest;
}
