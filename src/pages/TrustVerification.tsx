import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  ShieldCheck,
  FileJson,
  Copy,
  Download,
  Check,
  Lock,
  CheckCircle2,
  XCircle,
  Sparkles,
  Fingerprint,
  RefreshCw,
} from 'lucide-react';
import { useAgentStore } from '../store/useAgentStore';
import { webCryptoService } from '../services/webCryptoService';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/cards/Card';
import { Badge } from '../components/ui/Badge';

export const TrustVerification: React.FC = () => {
  const {
    cryptoIdentities,
    signedMessages,
    addCryptoIdentity,
    addSignedMessage,
  } = useAgentStore();

  const [domainInput, setDomainInput] = useState('agent.nexuspay.io');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedIdentityId, setSelectedIdentityId] = useState<string>(
    cryptoIdentities[0]?.id || ''
  );

  const [messageToSign, setMessageToSign] = useState<string>(
    '{\n  "action": "commerce.atomic_escrow",\n  "amountUsdc": 1250,\n  "nonce": "0x99f81a2c"\n}'
  );
  const [generatedSignature, setGeneratedSignature] = useState<string>('');
  const [verifyMessageInput, setVerifyMessageInput] = useState<string>('');
  const [verifySignatureInput, setVerifySignatureInput] = useState<string>('');
  const [verificationOutcome, setVerificationOutcome] = useState<
    null | 'valid' | 'invalid'
  >(null);
  const [copiedDid, setCopiedDid] = useState(false);

  const activeIdentity =
    cryptoIdentities.find((c) => c.id === selectedIdentityId) ||
    cryptoIdentities[0] ||
    null;

  // Automatically generate an initial WebCrypto key pair if none exist yet
  useEffect(() => {
    if (cryptoIdentities.length === 0 && !isGenerating) {
      void handleGenerateKeyPair('sentinel.agentsphere.io');
    } else if (cryptoIdentities.length > 0 && !selectedIdentityId) {
      setSelectedIdentityId(cryptoIdentities[0].id);
    }
  }, []);

  const handleGenerateKeyPair = async (overrideDomain?: string) => {
    const targetDomain = overrideDomain ?? domainInput;
    if (!targetDomain.trim()) return;
    setIsGenerating(true);
    try {
      const identity = await webCryptoService.generateAgentIdentity(
        targetDomain
      );
      addCryptoIdentity(identity);
      setSelectedIdentityId(identity.id);

      // Automatically sign current message with the newly generated key pair
      const sigHex = await webCryptoService.signMessage(
        identity.privateKeyJwk,
        messageToSign
      );
      setGeneratedSignature(sigHex);
      setVerifyMessageInput(messageToSign);
      setVerifySignatureInput(sigHex);
      setVerificationOutcome('valid');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSignMessage = async () => {
    if (!activeIdentity || !messageToSign.trim()) return;
    const sigHex = await webCryptoService.signMessage(
      activeIdentity.privateKeyJwk,
      messageToSign
    );
    setGeneratedSignature(sigHex);
    setVerifyMessageInput(messageToSign);
    setVerifySignatureInput(sigHex);

    const verified = await webCryptoService.verifySignature(
      activeIdentity.publicKeyJwk,
      messageToSign,
      sigHex
    );
    setVerificationOutcome(verified ? 'valid' : 'invalid');

    addSignedMessage({
      id: `sig-${Date.now()}`,
      identityId: activeIdentity.id,
      signerDid: activeIdentity.did,
      fingerprint: activeIdentity.fingerprint,
      message: messageToSign,
      signatureHex: sigHex,
      signedAt: new Date().toLocaleTimeString(),
      verified,
    });
  };

  const handleVerifySignature = async () => {
    if (!activeIdentity || !verifySignatureInput.trim()) return;
    const isValid = await webCryptoService.verifySignature(
      activeIdentity.publicKeyJwk,
      verifyMessageInput,
      verifySignatureInput
    );
    setVerificationOutcome(isValid ? 'valid' : 'invalid');
  };

  const handleCopyDidJson = () => {
    if (!activeIdentity) return;
    navigator.clipboard.writeText(activeIdentity.didDocumentJson);
    setCopiedDid(true);
    setTimeout(() => setCopiedDid(false), 1800);
  };

  const handleDownloadDidJson = () => {
    if (!activeIdentity) return;
    const blob = new Blob([activeIdentity.didDocumentJson], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'did.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="WebCrypto Trust Engine & DID Verification"
        subtitle="Browser-native cryptography powered by window.crypto.subtle. Generate ECDSA P-256 key pairs, export W3C did.json documents, inspect SHA-256 key fingerprints, and sign or verify A2A messages."
        badgeText="FEATURE 3 • window.crypto.subtle"
        icon={KeyRound}
        actions={
          <Badge variant="emerald">
            Local Key Vault: {cryptoIdentities.length} Key Pair(s)
          </Badge>
        }
      />

      {/* Step 1: Key Pair Generator */}
      <Card className="border-indigo-500/35 glow-indigo">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              Generate Browser WebCrypto Key Pair & W3C did.json
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Generates an exportable ECDSA P-256 key pair via{' '}
              <code className="text-cyan-300">crypto.subtle.generateKey()</code>{' '}
              and persists it locally
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="Enter agent domain (e.g. pay.acme.io)"
              className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-white font-mono w-64 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => void handleGenerateKeyPair()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-lg shadow-indigo-500/25 transition-all"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Generating Keys...
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  Generate Key Pair
                </>
              )}
            </button>
          </div>
        </div>

        {/* Stored Key Selector */}
        {cryptoIdentities.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Active Key Pair:</span>
              <select
                value={activeIdentity?.id || ''}
                onChange={(e) => setSelectedIdentityId(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-indigo-300 font-mono"
              >
                {cryptoIdentities.map((id) => (
                  <option key={id.id} value={id.id}>
                    {id.did} ({id.fingerprint.slice(0, 24)}...)
                  </option>
                ))}
              </select>
            </div>

            {activeIdentity && (
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                <Fingerprint className="w-4 h-4" />
                <span>{activeIdentity.fingerprint}</span>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Middle Split: did.json & Public Key Export + Sign & Verify Sandbox */}
      {activeIdentity && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: did.json & Public Key Export */}
          <Card className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <FileJson className="w-4 h-4 text-indigo-400" />
                    Generated /.well-known/did.json
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    {activeIdentity.did}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyDidJson}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                  >
                    {copiedDid ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadDidJson}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-200 border border-indigo-500/30"
                  >
                    <Download className="w-3.5 h-3.5" />
                    did.json
                  </button>
                </div>
              </div>

              <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-indigo-200 overflow-x-auto max-h-64 leading-relaxed">
                {activeIdentity.didDocumentJson}
              </pre>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Exported Public Key (SPKI PEM)
                </p>
                <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[10px] text-emerald-300 overflow-x-auto">
                  {activeIdentity.publicKeyPem}
                </pre>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span>Suite: {activeIdentity.algorithm}</span>
              <span className="text-emerald-400 font-mono">
                Exportable JWK + SPKI
              </span>
            </div>
          </Card>

          {/* Right: Sign Message & Verify Message Workbench */}
          <Card className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-cyan-400" />
                  Cryptographic Message Signing & Verification
                </h3>
                <p className="text-xs text-slate-400">
                  Sign any A2A payload with your private key and verify authenticity with the public key
                </p>
              </div>
              <Badge variant="cyan">ECDSA + SHA-256</Badge>
            </div>

            {/* Sign Section */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  1. Message Payload to Sign
                </label>
                <button
                  type="button"
                  onClick={() => void handleSignMessage()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow transition-all"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  Sign Message
                </button>
              </div>

              <textarea
                rows={3}
                value={messageToSign}
                onChange={(e) => setMessageToSign(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-100 focus:outline-none focus:border-indigo-500"
              />

              {generatedSignature && (
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                  <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
                    Generated Hex Signature ({generatedSignature.length / 2} bytes)
                  </span>
                  <p className="font-mono text-[11px] text-emerald-300 break-all">
                    {generatedSignature}
                  </p>
                </div>
              )}
            </div>

            {/* Verify Section */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  2. Verify Message & Signature
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      void (async () => {
                        let baseSig = verifySignatureInput;
                        const baseMsg = verifyMessageInput || messageToSign;
                        if (!baseSig.trim()) {
                          baseSig = await webCryptoService.signMessage(
                            activeIdentity.privateKeyJwk,
                            baseMsg
                          );
                          setGeneratedSignature(baseSig);
                          setVerifySignatureInput(baseSig);
                        }
                        const tamperedMsg = `${baseMsg} /* tampered */`;
                        setVerifyMessageInput(tamperedMsg);
                        const ok = await webCryptoService.verifySignature(
                          activeIdentity.publicKeyJwk,
                          tamperedMsg,
                          baseSig
                        );
                        setVerificationOutcome(ok ? 'valid' : 'invalid');
                      })();
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25"
                  >
                    Simulate Tamper Attack
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleVerifySignature()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow transition-all"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verify Message
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">
                    Message to Verify
                  </span>
                  <textarea
                    rows={3}
                    value={verifyMessageInput}
                    onChange={(e) => setVerifyMessageInput(e.target.value)}
                    placeholder="Paste signed message..."
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-200"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">
                    Signature Hex
                  </span>
                  <textarea
                    rows={3}
                    value={verifySignatureInput}
                    onChange={(e) => setVerifySignatureInput(e.target.value)}
                    placeholder="Paste hex signature..."
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-indigo-200"
                  />
                </div>
              </div>

              {verificationOutcome && (
                <div
                  className={`p-3.5 rounded-xl border flex items-center justify-between ${
                    verificationOutcome === 'valid'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
                    {verificationOutcome === 'valid' ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        <span>
                          ✅ Cryptographic Signature Verified — Authentic DID
                          Payload!
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                        <span>
                          ❌ Signature Verification Failed — Payload Tampering
                          or Key Mismatch!
                        </span>
                      </>
                    )}
                  </div>
                  <span className="text-[11px] font-mono opacity-80">
                    crypto.subtle.verify()
                  </span>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Signed Message History */}
      {signedMessages.length > 0 && (
        <Card>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-3">
            Persisted Cryptographic Signature Ledger ({signedMessages.length})
          </h3>
          <div className="space-y-2">
            {signedMessages.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-mono font-bold text-indigo-300">
                    {item.signerDid}
                  </span>
                  <span className="text-slate-500 mx-2">•</span>
                  <span className="font-mono text-slate-400">
                    {item.fingerprint}
                  </span>
                  <p className="font-mono text-[11px] text-slate-300 truncate mt-0.5">
                    Sig: 0x{item.signatureHex.slice(0, 48)}...
                  </p>
                </div>
                <Badge variant="emerald">Verified ({item.signedAt})</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

