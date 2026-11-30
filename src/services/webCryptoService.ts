import { StoredCryptoIdentity } from '../types/agent';

function bufferToHex(buffer: ArrayBuffer): string {
  const byteArray = new Uint8Array(buffer);
  return Array.from(byteArray)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBuffer(hex: string): ArrayBuffer {
  const clean = hex.trim().replace(/^0x/, '');
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) {
    bytes[i / 2] = parseInt(clean.substring(i, i + 2), 16);
  }
  return bytes.buffer;
}

function bufferToBase64Pem(buffer: ArrayBuffer, label: string): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = window.btoa(binary);
  const lines = base64.match(/.{1,64}/g) || [base64];
  return `-----BEGIN ${label}-----\n${lines.join('\n')}\n-----END ${label}-----`;
}

/**
 * FEATURE 3: WebCrypto Trust Engine Service
 * Uses browser-native window.crypto.subtle for real cryptographic key generation,
 * SHA-256 key fingerprinting, did.json document generation, signing, and verification.
 */
export const webCryptoService = {
  /**
   * Generates a real exportable ECDSA P-256 cryptographic key pair using window.crypto.subtle,
   * computes its SHA-256 key fingerprint, and synthesizes a W3C did.json document.
   */
  async generateAgentIdentity(
    domainOrLabel: string
  ): Promise<StoredCryptoIdentity> {
    const cleanDomain =
      domainOrLabel
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, '')
        .replace(/[^a-z0-9.-]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'agent.agentsphere.io';

    const keyPair = await window.crypto.subtle.generateKey(
      {
        name: 'ECDSA',
        namedCurve: 'P-256',
      },
      true,
      ['sign', 'verify']
    );

    const publicKeyJwk = await window.crypto.subtle.exportKey(
      'jwk',
      keyPair.publicKey
    );
    const privateKeyJwk = await window.crypto.subtle.exportKey(
      'jwk',
      keyPair.privateKey
    );
    const spkiBuffer = await window.crypto.subtle.exportKey(
      'spki',
      keyPair.publicKey
    );

    // Compute SHA-256 Fingerprint over SPKI public key bytes
    const digestBuffer = await window.crypto.subtle.digest(
      'SHA-256',
      spkiBuffer
    );
    const digestHex = bufferToHex(digestBuffer);
    const formattedFingerprint = `SHA256:${digestHex
      .slice(0, 32)
      .match(/.{1,2}/g)
      ?.join(':')}`;

    const publicKeyPem = bufferToBase64Pem(spkiBuffer, 'PUBLIC KEY');
    const did = `did:web:${cleanDomain}`;
    const keyId = `${did}#key-1`;

    const didDocument = {
      '@context': [
        'https://www.w3.org/ns/did/v1',
        'https://w3id.org/security/suites/jws-2020/v1',
      ],
      id: did,
      controller: did,
      created: new Date().toISOString(),
      keyFingerprint: formattedFingerprint,
      verificationMethod: [
        {
          id: keyId,
          type: 'JsonWebKey2020',
          controller: did,
          publicKeyJwk,
        },
      ],
      authentication: [keyId],
      assertionMethod: [keyId],
      service: [
        {
          id: `${did}#agent-manifest`,
          type: 'OpenAgenticWebManifest',
          serviceEndpoint: `https://${cleanDomain}/.well-known/agent.json`,
        },
      ],
    };

    return {
      id: `crypto-id-${Date.now()}`,
      label: domainOrLabel.trim() || cleanDomain,
      did,
      algorithm: 'ECDSA P-256 (SHA-256)',
      createdAt: new Date().toLocaleTimeString(),
      fingerprint: formattedFingerprint,
      publicKeyJwk,
      privateKeyJwk,
      publicKeyPem,
      didDocumentJson: JSON.stringify(didDocument, null, 2),
    };
  },

  /**
   * Signs an arbitrary message string using the stored private JWK via window.crypto.subtle.sign.
   */
  async signMessage(
    privateKeyJwk: JsonWebKey,
    message: string
  ): Promise<string> {
    const cryptoPrivateKey = await window.crypto.subtle.importKey(
      'jwk',
      privateKeyJwk,
      {
        name: 'ECDSA',
        namedCurve: 'P-256',
      },
      false,
      ['sign']
    );

    const encoded = new TextEncoder().encode(message);
    const signatureBuffer = await window.crypto.subtle.sign(
      {
        name: 'ECDSA',
        hash: { name: 'SHA-256' },
      },
      cryptoPrivateKey,
      encoded
    );

    return bufferToHex(signatureBuffer);
  },

  /**
   * Verifies a message and hex signature against a public JWK via window.crypto.subtle.verify.
   */
  async verifySignature(
    publicKeyJwk: JsonWebKey,
    message: string,
    signatureHex: string
  ): Promise<boolean> {
    try {
      const cryptoPublicKey = await window.crypto.subtle.importKey(
        'jwk',
        publicKeyJwk,
        {
          name: 'ECDSA',
          namedCurve: 'P-256',
        },
        false,
        ['verify']
      );

      const encoded = new TextEncoder().encode(message);
      const signatureBuffer = hexToBuffer(signatureHex);

      return await window.crypto.subtle.verify(
        {
          name: 'ECDSA',
          hash: { name: 'SHA-256' },
        },
        cryptoPublicKey,
        signatureBuffer,
        encoded
      );
    } catch {
      return false;
    }
  },
};

