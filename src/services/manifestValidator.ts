import {
  PublicAgentManifest,
  PublicCapabilityDescriptor,
  ValidationIssue,
  ValidationResult,
} from '../types/agent';

/**
 * Manifest Validator Service for Open Agentic Web /.well-known/agent.json files.
 * Validates required fields:
 * - name
 * - version
 * - capabilities
 * - endpoint
 */
export const manifestValidator = {
  validateManifest(rawInput: unknown): ValidationResult {
    const errors: ValidationIssue[] = [];
    const warnings: ValidationIssue[] = [];
    const checkedAt = new Date().toLocaleTimeString();

    if (rawInput === null || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
      errors.push({
        field: 'root',
        code: 'INVALID_TYPE',
        message: 'Manifest root must be a valid JSON object.',
        severity: 'error',
      });
      return {
        isValid: false,
        statusBadge: '❌ Invalid Manifest',
        validationScore: 0,
        errors,
        warnings,
        normalizedManifest: null,
        checkedAt,
      };
    }

    const data = rawInput as Record<string, unknown>;

    // 1. Validate required field: name
    if (!('name' in data) || data.name === undefined || data.name === null) {
      errors.push({
        field: 'name',
        code: 'MISSING_REQUIRED',
        message: 'Required field "name" is missing from agent.json.',
        severity: 'error',
      });
    } else if (typeof data.name !== 'string') {
      errors.push({
        field: 'name',
        code: 'INVALID_TYPE',
        message: 'Field "name" must be a string.',
        severity: 'error',
      });
    } else if (data.name.trim().length < 2) {
      errors.push({
        field: 'name',
        code: 'EMPTY_VALUE',
        message: 'Field "name" must contain at least 2 characters.',
        severity: 'error',
      });
    }

    // 2. Validate required field: version
    if (!('version' in data) || data.version === undefined || data.version === null) {
      errors.push({
        field: 'version',
        code: 'MISSING_REQUIRED',
        message: 'Required field "version" is missing from agent.json.',
        severity: 'error',
      });
    } else if (typeof data.version !== 'string') {
      errors.push({
        field: 'version',
        code: 'INVALID_TYPE',
        message: 'Field "version" must be a string (e.g. "1.0.0").',
        severity: 'error',
      });
    } else if (!data.version.trim()) {
      errors.push({
        field: 'version',
        code: 'EMPTY_VALUE',
        message: 'Field "version" cannot be empty.',
        severity: 'error',
      });
    } else if (!/^\d+\.\d+\.\d+(-[a-zA-Z0-9.]+)?$/.test(data.version.trim())) {
      warnings.push({
        field: 'version',
        code: 'RECOMMENDATION',
        message: 'Recommended semantic versioning format (e.g., "1.0.0").',
        severity: 'warning',
      });
    }

    // 3. Validate required field: capabilities
    if (!('capabilities' in data) || data.capabilities === undefined || data.capabilities === null) {
      errors.push({
        field: 'capabilities',
        code: 'MISSING_REQUIRED',
        message: 'Required field "capabilities" is missing from agent.json.',
        severity: 'error',
      });
    } else if (!Array.isArray(data.capabilities)) {
      errors.push({
        field: 'capabilities',
        code: 'INVALID_TYPE',
        message: 'Field "capabilities" must be an array of capability descriptors or strings.',
        severity: 'error',
      });
    } else if (data.capabilities.length === 0) {
      errors.push({
        field: 'capabilities',
        code: 'EMPTY_VALUE',
        message: 'Field "capabilities" must contain at least 1 capability.',
        severity: 'error',
      });
    } else {
      data.capabilities.forEach((cap, idx) => {
        if (typeof cap === 'string') {
          if (!cap.trim()) {
            errors.push({
              field: `capabilities[${idx}]`,
              code: 'EMPTY_VALUE',
              message: `Capability at index ${idx} cannot be an empty string.`,
              severity: 'error',
            });
          }
        } else if (cap && typeof cap === 'object') {
          const capObj = cap as Record<string, unknown>;
          if (typeof capObj.name !== 'string' || !capObj.name.trim()) {
            errors.push({
              field: `capabilities[${idx}].name`,
              code: 'MISSING_REQUIRED',
              message: `Capability object at index ${idx} is missing a valid "name" string.`,
              severity: 'error',
            });
          }
        } else {
          errors.push({
            field: `capabilities[${idx}]`,
            code: 'INVALID_TYPE',
            message: `Capability at index ${idx} must be a string or capability descriptor object.`,
            severity: 'error',
          });
        }
      });
    }

    // 4. Validate required field: endpoint
    if (!('endpoint' in data) || data.endpoint === undefined || data.endpoint === null) {
      errors.push({
        field: 'endpoint',
        code: 'MISSING_REQUIRED',
        message: 'Required field "endpoint" is missing from agent.json.',
        severity: 'error',
      });
    } else if (typeof data.endpoint !== 'string') {
      errors.push({
        field: 'endpoint',
        code: 'INVALID_TYPE',
        message: 'Field "endpoint" must be a string URL.',
        severity: 'error',
      });
    } else if (!data.endpoint.trim()) {
      errors.push({
        field: 'endpoint',
        code: 'EMPTY_VALUE',
        message: 'Field "endpoint" cannot be empty.',
        severity: 'error',
      });
    } else {
      const ep = data.endpoint.trim();
      const isUrlOrPath =
        ep.startsWith('https://') ||
        ep.startsWith('http://') ||
        ep.startsWith('/');
      if (!isUrlOrPath) {
        errors.push({
          field: 'endpoint',
          code: 'INVALID_FORMAT',
          message: 'Field "endpoint" must start with "https://", "http://", or "/".',
          severity: 'error',
        });
      }
    }

    // Optional recommended fields check
    if (typeof data.description !== 'string' || !data.description.trim()) {
      warnings.push({
        field: 'description',
        code: 'RECOMMENDATION',
        message: 'Adding a "description" field improves semantic discovery ranking.',
        severity: 'warning',
      });
    }

    if (typeof data.did !== 'string' || !data.did.startsWith('did:')) {
      warnings.push({
        field: 'did',
        code: 'RECOMMENDATION',
        message: 'No explicit "did" field provided; AgentSphere will synthesize a W3C did:web identifier.',
        severity: 'warning',
      });
    }

    const isValid = errors.length === 0;

    // Calculate Validation Score (0 - 100)
    let validationScore = 100;
    if (!isValid) {
      validationScore = Math.max(0, 100 - errors.length * 25);
    } else {
      validationScore = Math.max(85, 100 - warnings.length * 4);
    }

    const normalizedManifest: PublicAgentManifest | null = isValid
      ? {
          name: (data.name as string).trim(),
          version: (data.version as string).trim(),
          endpoint: (data.endpoint as string).trim(),
          description:
            typeof data.description === 'string' && data.description.trim()
              ? data.description.trim()
              : `Autonomous web agent exposed by ${(data.name as string).trim()}.`,
          did:
            typeof data.did === 'string' && data.did.trim()
              ? data.did.trim()
              : undefined,
          protocol:
            data.protocol === 'A2A-v1.4' ||
            data.protocol === 'MCP-2.0' ||
            data.protocol === 'OpenAgent-RPC' ||
            data.protocol === 'GraphQL-Mesh'
              ? data.protocol
              : 'A2A-v1.4',
          provider:
            typeof data.provider === 'string' && data.provider.trim()
              ? data.provider.trim()
              : undefined,
          capabilities: (data.capabilities as Array<string | PublicCapabilityDescriptor>).map(
            (cap) => {
              if (typeof cap === 'string') {
                return {
                  name: cap.trim(),
                  slug: cap
                    .trim()
                    .toLowerCase()
                    .replace(/[^a-z0-9.]+/g, '_'),
                  description: `Executes ${cap.trim()} capability via agent endpoint.`,
                };
              }
              return cap;
            }
          ),
        }
      : null;

    return {
      isValid,
      statusBadge: isValid ? '✅ Valid Manifest' : '❌ Invalid Manifest',
      validationScore,
      errors,
      warnings,
      normalizedManifest,
      checkedAt,
    };
  },

  /**
   * Parses raw string text as JSON and validates its manifest structure.
   */
  parseAndValidateJson(rawText: string): {
    parseError: string | null;
    validation: ValidationResult;
  } {
    try {
      const parsed = JSON.parse(rawText);
      return {
        parseError: null,
        validation: this.validateManifest(parsed),
      };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Malformed JSON syntax';
      return {
        parseError: `Invalid JSON syntax: ${message}`,
        validation: {
          isValid: false,
          statusBadge: '❌ Invalid Manifest',
          validationScore: 0,
          errors: [
            {
              field: 'json',
              code: 'INVALID_FORMAT',
              message: `JSON Parse Failure: ${message}`,
              severity: 'error',
            },
          ],
          warnings: [],
          normalizedManifest: null,
          checkedAt: new Date().toLocaleTimeString(),
        },
      };
    }
  },
};

