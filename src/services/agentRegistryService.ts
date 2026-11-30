import {
  AgentCapability,
  AgentNode,
  CapabilityCategory,
  NewAgentRegistrationPayload,
  PublicAgentManifest,
  PublicCapabilityDescriptor,
} from '../types/agent';
import { trustScoreEngine } from './trustScoreEngine';

/**
 * Service for AgentSphere registry operations, DID generation, and /.well-known/agent.json synthesis.
 */
export const agentRegistryService = {
  /**
   * Generates a W3C-compliant did:web identifier from a domain name.
   */
  generateWebDid(domain: string, handleSlug: string): string {
    const cleanDomain = domain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '')
      .replace(/:/g, '%3A');
    return `did:web:${cleanDomain}:${handleSlug}`;
  },

  /**
   * Extracts clean domain host from any input URL or domain string.
   */
  extractDomain(urlOrDomain: string): string {
    const trimmed = urlOrDomain.trim();
    try {
      const withProto = /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`;
      const parsed = new URL(withProto);
      return parsed.host;
    } catch {
      return trimmed
        .toLowerCase()
        .replace(/^https?:\/\//, '')
        .replace(/\/.*$/, '');
    }
  },

  /**
   * Builds a standardized /.well-known/agent.json manifest document for any registered agent.
   */
  buildWellKnownManifest(agent: AgentNode): string {
    const manifest = {
      name: agent.name,
      version: agent.version,
      description: agent.description,
      did: agent.did,
      endpoint: agent.endpoint,
      protocol: agent.protocol,
      provider: agent.provider,
      trustAttestation: {
        score: agent.trust.overallScore,
        tier: agent.trust.tier,
        validationScore: agent.trust.validationScore,
        attestationHash: agent.trust.attestationHash,
        formula: '40% Success Rate | 20% Latency | 20% Uptime | 20% Validation',
      },
      capabilities: agent.capabilities.map((cap) => ({
        name: cap.name,
        slug: cap.slug,
        category: cap.category,
        description: cap.description,
        avgLatencyMs: cap.avgLatencyMs,
        costPerCall: cap.costPerCall,
        inputSchema: this.safeParseJson(cap.inputSchema),
        outputSchema: this.safeParseJson(cap.outputSchema),
      })),
    };
    return JSON.stringify(manifest, null, 2);
  },

  safeParseJson(str: string): unknown {
    try {
      return JSON.parse(str);
    } catch {
      return str;
    }
  },

  /**
   * Converts a validated PublicAgentManifest from https://domain/.well-known/agent.json into a full AgentNode.
   */
  createAgentFromManifest(
    manifest: PublicAgentManifest,
    sourceUrl: string,
    validationScore: number,
    existingCount: number,
    initialLatencyMs = 38
  ): AgentNode {
    const domain = this.extractDomain(sourceUrl);
    const slug = manifest.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const did = manifest.did || this.generateWebDid(domain, slug || 'agent');
    const manifestUrl = `${
      sourceUrl.startsWith('http://') ? 'http://' : 'https://'
    }${domain}/.well-known/agent.json`;

    const gradients = [
      'from-indigo-500 to-cyan-400',
      'from-emerald-500 to-teal-400',
      'from-fuchsia-500 to-indigo-500',
      'from-amber-500 to-rose-500',
      'from-cyan-500 to-blue-500',
    ];

    const capabilities: AgentCapability[] = manifest.capabilities.map(
      (rawCap, idx) => {
        const cap: PublicCapabilityDescriptor =
          typeof rawCap === 'string' ? { name: rawCap } : rawCap;
        const capSlug =
          cap.slug ||
          `agent.${cap.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/(^_|_$)/g, '')}`;
        const category: CapabilityCategory = cap.category || 'Orchestration';

        const inputSchemaStr =
          typeof cap.inputSchema === 'string'
            ? cap.inputSchema
            : cap.inputSchema
            ? JSON.stringify(cap.inputSchema, null, 2)
            : '{\n  "action": "invoke",\n  "parameters": {\n    "query": "test_payload"\n  }\n}';

        const outputSchemaStr =
          typeof cap.outputSchema === 'string'
            ? cap.outputSchema
            : cap.outputSchema
            ? JSON.stringify(cap.outputSchema, null, 2)
            : '{ "status": "OK", "result": "object", "timestamp": "ISO8601" }';

        return {
          id: `cap-live-${Date.now()}-${idx}`,
          name: cap.name,
          slug: capSlug,
          category,
          description:
            cap.description ||
            `Live capability exposed by ${manifest.name} via ${manifest.endpoint}`,
          inputSchema: inputSchemaStr,
          outputSchema: outputSchemaStr,
          avgLatencyMs: cap.avgLatencyMs ?? initialLatencyMs,
          costPerCall: cap.costPerCall || '$0.001 / call',
          verified: true,
        };
      }
    );

    const primaryCategory: CapabilityCategory =
      capabilities[0]?.category || 'Orchestration';

    const successRatePct = 99.6;
    const uptimePct = 99.9;
    const trustCalc = trustScoreEngine.calculateTrustScore({
      successRatePct,
      avgLatencyMs: initialLatencyMs,
      uptimePct,
      validationScore,
    });

    return {
      id: `agent-live-${Date.now()}`,
      did,
      name: manifest.name,
      handle: `@${slug}`,
      domain,
      endpoint: manifest.endpoint.startsWith('/')
        ? `https://${domain}${manifest.endpoint}`
        : manifest.endpoint,
      provider: manifest.provider || `${domain} Sovereign Host`,
      avatarGradient: gradients[existingCount % gradients.length],
      description:
        manifest.description ||
        `Verified web agent discovered at ${manifestUrl}`,
      version: manifest.version,
      protocol: manifest.protocol || 'A2A-v1.4',
      manifestUrl,
      status: 'online',
      primaryCategory,
      capabilities,
      trust: {
        overallScore: trustCalc.overallScore,
        tier: trustCalc.tier,
        cryptographicIdentity: 98,
        slaReliability: trustCalc.breakdown.rawLatencyScore,
        peerEndorsements: 24,
        schemaCompliance: validationScore,
        securityAuditScore: 94,
        validationStatus: validationScore >= 95 ? 'valid' : 'warnings',
        validationScore,
        formulaBreakdown: trustCalc.breakdown,
        lastAuditedAt: 'Just now (Live Import)',
        attestationHash: `0x${Math.random().toString(16).substring(2, 6)}...${Math.random()
          .toString(16)
          .substring(2, 7)}`,
      },
      telemetry: {
        totalInteractions: 100,
        successRatePct,
        avgLatencyMs: initialLatencyMs,
        uptimePct,
        activePeers: 4,
      },
      registeredAt: new Date().toISOString().split('T')[0],
      tags: ['Live-Manifest', manifest.protocol || 'A2A-v1.4', domain],
      coordinates: {
        x: 260 + ((existingCount * 110) % 420),
        y: 160 + ((existingCount * 85) % 260),
      },
    };
  },

  /**
   * Constructs a new AgentNode instance from the manual registration form payload.
   */
  createAgentFromPayload(
    payload: NewAgentRegistrationPayload,
    existingCount: number
  ): AgentNode {
    const cleanDomain = this.extractDomain(payload.domain);
    const slug = payload.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const manifest: PublicAgentManifest = {
      name: payload.name,
      version: '1.0.0',
      description: payload.description,
      did: this.generateWebDid(cleanDomain, slug),
      endpoint: payload.endpoint || `https://${cleanDomain}/api/a2a`,
      protocol: payload.protocol,
      provider: payload.provider || 'Independent Web Publisher',
      capabilities: [
        {
          name: payload.capabilityName,
          slug: `${payload.primaryCategory
            .toLowerCase()
            .replace(/\s+/g, '_')}.${slug}`,
          category: payload.primaryCategory,
          description: payload.capabilityDescription,
          avgLatencyMs: 42,
          costPerCall: '$0.001 / call',
        },
      ],
    };

    return this.createAgentFromManifest(
      manifest,
      cleanDomain,
      96,
      existingCount,
      42
    );
  },
};
