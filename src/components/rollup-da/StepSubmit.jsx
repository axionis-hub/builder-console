import React, { useState } from 'react';
import { DEMO_MODE, API_URL } from '../../config.js';
import { NETWORKS } from '../../utils/configGenerator.js';

const DEFAULT_BLOB = 'Hello from Axionis Builder Console!';

/** Generate a random-looking hex string of given byte length */
function randomHex(byteLen) {
  return Array.from({ length: byteLen }, () =>
    Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
  ).join('');
}

/** Generate a mock blob submit response */
function mockResponse(namespaceHex, data, network) {
  const net = NETWORKS[network] || NETWORKS.mocha;
  const height = 2_000_000 + Math.floor(Math.random() * 500_000);
  const txHash = '0x' + randomHex(32);
  const commitment = '0x' + randomHex(32);
  const gasUsed = 30_000 + Math.floor(Math.random() * 30_000);
  const encoder = new TextEncoder();
  const byteLen = encoder.encode(data).length;

  return {
    ok: true,
    namespace: namespaceHex,
    height,
    commitment,
    size: byteLen,
    gasUsed,
    txHash,
    explorerUrl: `${net.celeniumBase}/tx/${txHash.slice(2)}`,
  };
}

/**
 * Step 4 — Demo Blob Submit
 *
 * Props:
 *   namespace  {object}   Encoded namespace { hex, bytes, version }
 *   network    {string}   Selected network ID
 */
export default function StepSubmit({ namespace, network }) {
  const [blobData, setBlobData] = useState(DEFAULT_BLOB);
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const activeNetwork = network || 'mocha';
  const net = NETWORKS[activeNetwork] || NETWORKS.mocha;
  const encoder = new TextEncoder();
  const blobBytes = encoder.encode(blobData);
  const blobHexPreview = '0x' + Array.from(blobBytes.slice(0, 16))
    .map(b => b.toString(16).padStart(2, '0')).join('') +
    (blobBytes.length > 16 ? '...' : '');

  async function handleSubmit() {
    if (!blobData.trim()) return;
    setStatus('loading');
    setError(null);
    setResult(null);

    try {
      if (DEMO_MODE) {
        // Simulate network latency
        await new Promise((r) => setTimeout(r, 2000));
        setResult(mockResponse(namespace?.hex || '0x00', blobData, activeNetwork));
        setStatus('success');
      } else {
        const res = await fetch(`${API_URL}/api/blob/submit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            namespace: namespace?.hex,
            data: blobData,
            network: activeNetwork,
          }),
        });

        if (!res.ok) {
          const errBody = await res.json().catch(() => ({ message: res.statusText }));
          throw new Error(errBody.message || 'Blob submission failed');
        }

        const data = await res.json();
        setResult(data);
        setStatus('success');
      }
    } catch (err) {
      setError(err.message || 'Unknown error');
      setStatus('error');
    }
  }

  function handleReset() {
    setStatus('idle');
    setResult(null);
    setError(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#d6ecd9] mb-1">Submit a demo blob</h2>
        <p className="text-sm text-[#6b8279]">
          Test your namespace by submitting a blob to Celestia{' '}
          <span className="text-[#d6ecd9] font-medium">{net.name}</span>.{' '}
          {DEMO_MODE && (
            <span className="text-amber-300">
              Demo mode — no real transaction is sent.
            </span>
          )}
        </p>
      </div>

      {/* Namespace being used */}
      <div className="rounded-lg border border-[#183024] bg-[#050a07] px-4 py-3 text-sm">
        <p className="text-xs text-[#4a5d54] uppercase tracking-wider mb-1">Namespace</p>
        <p className="font-mono text-[#00ff88] break-all">{namespace?.hex || '—'}</p>
      </div>

      {/* Blob data input */}
      <div className="space-y-2">
        <label htmlFor="blob-input" className="block text-sm font-medium text-[#d6ecd9]">
          Blob data
          <span className="ml-2 text-xs font-normal text-[#4a5d54]">
            arbitrary UTF-8 payload — in production, this is your rollup block data
          </span>
        </label>
        <textarea
          id="blob-input"
          value={blobData}
          onChange={(e) => setBlobData(e.target.value)}
          rows={4}
          className="w-full rounded-lg border border-[#183024] bg-[#050a07] px-4 py-3 text-sm text-[#d6ecd9] placeholder-[#4a5d54] font-mono focus:outline-none focus:ring-2 focus:ring-[#00ff88]/40 focus:border-[#00ff88]/60 resize-none transition-all"
          placeholder="Enter blob data..."
        />
      </div>

      {/* Encoded blob preview */}
      <div className="rounded-lg border border-[#183024] bg-[#050a07] px-4 py-2.5 text-sm">
        <p className="text-xs text-[#4a5d54] uppercase tracking-wider mb-1">Blob preview (hex)</p>
        <p className="font-mono text-xs text-[#4a5d54] break-all">
          {blobData ? blobHexPreview : '—'}
        </p>
        <p className="text-xs text-[#4a5d54] mt-1">{blobBytes.length} bytes</p>
      </div>

      {/* Submit / Reset buttons */}
      <div className="flex gap-3">
        {status !== 'success' ? (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={status === 'loading' || !blobData.trim() || !namespace?.hex}
            className="flex items-center gap-2 rounded-lg bg-[#00ff88] hover:bg-[#4ade80] disabled:opacity-50 disabled:cursor-not-allowed px-5 py-2.5 text-sm font-medium text-black transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff88]"
          >
            {status === 'loading' ? (
              <>
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Submitting blob…
              </>
            ) : (
              <>
                <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M2 8h12M10 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {DEMO_MODE ? 'Submit Demo Blob' : 'Submit Blob'}
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-[#183024] bg-[#050a07] px-5 py-2.5 text-sm text-[#6b8279] hover:text-[#d6ecd9] hover:border-[#183024] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff88]"
          >
            Submit another blob
          </button>
        )}
      </div>

      {/* Success result */}
      {status === 'success' && result && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-4 space-y-3 text-sm">
          <div className="flex items-center gap-2 text-emerald-400 font-medium">
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
              <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Blob submitted successfully
            {DEMO_MODE && <span className="text-xs text-emerald-400/60 font-normal">(demo)</span>}
          </div>

          <div className="grid gap-2 font-mono text-xs">
            <ResultRow label="Namespace" value={result.namespace} mono />
            <ResultRow label="Block Height" value={result.height?.toLocaleString()} />
            <ResultRow label="Commitment" value={result.commitment} mono />
            <ResultRow label="Blob Size" value={`${result.size} bytes`} />
            <ResultRow label="Gas Used" value={result.gasUsed?.toLocaleString()} />
            <ResultRow label="TX Hash" value={result.txHash} mono />
          </div>

          {result.explorerUrl && (
            <a
              href={result.explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-[#00ff88] hover:text-[#4ade80] underline underline-offset-2 transition-colors"
            >
              View on Celenium
              <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M2 10L10 2M10 2H5M10 2v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          )}
        </div>
      )}

      {/* Error state */}
      {status === 'error' && error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm">
          <p className="text-red-400 font-medium mb-1">Submission failed</p>
          <p className="text-red-300/70 text-xs font-mono">{error}</p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-2 text-xs text-red-400 hover:text-red-300 underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

/** Small helper row for the result grid */
function ResultRow({ label, value, mono }) {
  return (
    <div className="flex gap-2 items-start">
      <span className="shrink-0 w-28 text-[#4a5d54] not-mono text-xs">{label}:</span>
      <span
        className={[
          'text-[#d6ecd9] break-all',
          mono ? 'font-mono text-xs' : 'text-xs',
        ].join(' ')}
      >
        {value ?? '—'}
      </span>
    </div>
  );
}
