import React, { useState, useEffect } from 'react';
import {
  encodeNamespace,
  generateRandomNamespace,
  validateNamespaceInput,
} from '../../utils/namespaceEncoder.js';

/**
 * Step 2 — Namespace Configuration
 *
 * Props:
 *   namespaceName {string}              Current human-readable name
 *   onNamespaceChange {(name: string, encoded: object) => void}
 */
export default function StepNamespace({ namespaceName, onNamespaceChange }) {
  const [input, setInput] = useState(namespaceName || '');
  const [encoded, setEncoded] = useState(null);
  const [validation, setValidation] = useState({ valid: true });

  // Encode whenever input changes
  useEffect(() => {
    if (!input) {
      setEncoded(null);
      setValidation({ valid: false, error: 'Namespace name is required' });
      return;
    }

    const v = validateNamespaceInput(input);
    setValidation(v);

    if (v.valid) {
      const result = encodeNamespace(input);
      setEncoded(result);
      onNamespaceChange(input, result);
    } else {
      setEncoded(null);
    }
  }, [input]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleRandom() {
    const result = generateRandomNamespace();
    // Generate a random readable-ish label for display
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const label = Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    setInput(label);
    // encoded will be set via the useEffect on input change
  }

  // Byte breakdown for the visual display
  const versionByte = encoded ? Array.from(encoded.bytes).slice(0, 1) : [];
  const idBytes = encoded ? Array.from(encoded.bytes).slice(1) : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#d6ecd9] mb-1">Configure your namespace</h2>
        <p className="text-sm text-[#6b8279]">
          Your rollup will submit blobs to this Celestia namespace. Choose a unique name that identifies your chain.
        </p>
      </div>

      {/* Explainer */}
      <div className="rounded-lg border border-[#00ff88]/30 bg-[#00ff88]/5 px-4 py-3 text-sm text-[#86efac] leading-relaxed">
        <p className="font-medium text-[#00ff88] mb-1">What is a namespace?</p>
        Celestia namespaces are 29-byte identifiers that partition blob data across the block space.
        Your rollup submits blobs to this namespace, and light nodes sample only the data they need —
        enabling efficient data availability without downloading the full block.
      </div>

      {/* Input row */}
      <div className="space-y-2">
        <label htmlFor="ns-input" className="block text-sm font-medium text-[#d6ecd9]">
          Namespace name
          <span className="ml-2 text-xs text-[#4a5d54] font-normal">
            1–28 chars, letters / numbers / hyphens / underscores
          </span>
        </label>

        <div className="flex gap-2">
          <input
            id="ns-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={28}
            placeholder="e.g. my-rollup"
            className={[
              'flex-1 rounded-lg border bg-[#050a07] px-4 py-2.5 text-sm text-[#d6ecd9] placeholder-[#4a5d54] focus:outline-none focus:ring-2 transition-all',
              !validation.valid && input
                ? 'border-red-500/60 focus:ring-red-500/30'
                : 'border-[#183024] focus:ring-[#00ff88]/40 focus:border-[#00ff88]/60',
            ].join(' ')}
          />
          <button
            type="button"
            onClick={handleRandom}
            className="shrink-0 rounded-lg border border-[#183024] bg-[#050a07] px-3 py-2.5 text-sm text-[#6b8279] hover:bg-[#0a1510] hover:text-[#d6ecd9] hover:border-[#183024] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff88]"
            title="Generate a random namespace"
          >
            Random
          </button>
        </div>

        {/* Validation message */}
        {!validation.valid && input && (
          <p className="text-xs text-red-400">{validation.error}</p>
        )}

        {/* Character counter */}
        <p className="text-xs text-[#4a5d54] text-right">{input.length} / 28</p>
      </div>

      {/* Live hex preview */}
      {encoded && (
        <div className="space-y-3">
          <div className="rounded-lg border border-[#183024] bg-[#050a07] px-4 py-3">
            <p className="text-xs font-medium text-[#4a5d54] uppercase tracking-wider mb-1.5">
              Encoded namespace (29 bytes)
            </p>
            <p className="font-mono text-sm text-[#00ff88] break-all">{encoded.hex}</p>
          </div>

          {/* Byte breakdown */}
          <div className="rounded-lg border border-[#183024] bg-[#050a07] px-4 py-3 space-y-2">
            <p className="text-xs font-medium text-[#4a5d54] uppercase tracking-wider">
              Namespace breakdown
            </p>

            <div className="flex gap-2 flex-wrap">
              {/* Version byte */}
              {versionByte.map((b, i) => (
                <div key={`v-${i}`} className="flex flex-col items-center gap-0.5">
                  <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25">
                    {b.toString(16).padStart(2, '0')}
                  </span>
                  {i === 0 && (
                    <span className="text-[10px] text-amber-400/70">ver</span>
                  )}
                </div>
              ))}

              {/* Separator */}
              <div className="flex items-center">
                <span className="text-[#183024] text-lg">|</span>
              </div>

              {/* ID bytes — first several visible, rest collapsed */}
              {idBytes.slice(0, 14).map((b, i) => (
                <div key={`id-${i}`} className="flex flex-col items-center gap-0.5">
                  <span
                    className={[
                      'font-mono text-xs px-1.5 py-0.5 rounded border',
                      b !== 0
                        ? 'bg-[#00ff88]/15 text-[#00ff88] border-[#00ff88]/25'
                        : 'bg-[#0a1510] text-[#4a5d54] border-[#183024]',
                    ].join(' ')}
                  >
                    {b.toString(16).padStart(2, '0')}
                  </span>
                  {i === 0 && <span className="text-[10px] text-[#00ff88]/70">id[0]</span>}
                </div>
              ))}

              {idBytes.length > 14 && (
                <div className="flex items-end pb-1">
                  <span className="text-xs text-[#4a5d54]">+{idBytes.length - 14} more</span>
                </div>
              )}
            </div>

            <div className="flex gap-4 mt-1 flex-wrap text-xs text-[#4a5d54]">
              <span>
                <span className="inline-block w-2 h-2 rounded-sm bg-amber-500/40 mr-1 align-middle" />
                Version byte (0x00 = user namespace)
              </span>
              <span>
                <span className="inline-block w-2 h-2 rounded-sm bg-[#00ff88]/40 mr-1 align-middle" />
                Non-zero ID bytes ({input.length})
              </span>
              <span>
                <span className="inline-block w-2 h-2 rounded-sm bg-[#183024] mr-1 align-middle" />
                Zero padding ({28 - input.length} bytes)
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
