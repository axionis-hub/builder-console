import React, { useState, useEffect } from 'react';
import { generateConfig, NETWORKS, FRAMEWORKS } from '../../utils/configGenerator.js';

const NETWORK_OPTIONS = [
  { id: 'mocha', label: 'Mocha Testnet', color: 'text-amber-400', dot: 'bg-amber-400' },
  { id: 'arabica', label: 'Arabica Devnet', color: 'text-emerald-400', dot: 'bg-emerald-400' },
  { id: 'mainnet', label: 'Mainnet Beta', color: 'text-[#00ff88]', dot: 'bg-[#00ff88]' },
];

/**
 * Step 3 — Generated Config
 *
 * Props:
 *   framework  {string}   Selected framework ID
 *   namespace  {object}   Encoded namespace object
 *   network    {string}   Selected network ID
 *   onNetworkChange {(id: string) => void}
 */
export default function StepConfig({ framework, namespace, network, onNetworkChange }) {
  const [copied, setCopied] = useState(false);
  const [activeNetwork, setActiveNetwork] = useState(network || 'mocha');

  const result = generateConfig(framework, namespace, activeNetwork);
  const fw = FRAMEWORKS[framework] || FRAMEWORKS.rollkit;

  function handleNetworkChange(id) {
    setActiveNetwork(id);
    onNetworkChange?.(id);
  }

  function handleCopy() {
    navigator.clipboard.writeText(result.config).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleDownload() {
    const blob = new Blob([result.config], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#d6ecd9] mb-1">Generated configuration</h2>
        <p className="text-sm text-[#6b8279]">
          Your {fw.name} DA config for Celestia. Select a network, copy or download the file, and
          follow the integration instructions below.
        </p>
      </div>

      {/* Network selector */}
      <div className="flex flex-wrap gap-2">
        {NETWORK_OPTIONS.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => handleNetworkChange(n.id)}
            className={[
              'flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff88]',
              activeNetwork === n.id
                ? 'border-[#00ff88]/60 bg-[#00ff88]/10 text-[#d6ecd9]'
                : 'border-[#183024] bg-[#050a07] text-[#6b8279] hover:border-[#183024] hover:text-[#d6ecd9]',
            ].join(' ')}
          >
            <span className={`h-2 w-2 rounded-full ${n.dot}`} />
            {n.label}
          </button>
        ))}
      </div>

      {/* Config block */}
      <div className="rounded-xl border border-[#183024] bg-[#000000] overflow-hidden">
        {/* Header bar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#183024] bg-[#050a07]">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[#4a5d54]">{result.filename}</span>
            <span className="rounded border border-[#183024] bg-[#0a1510] px-1.5 py-0.5 text-[10px] text-[#4a5d54] uppercase tracking-wider">
              {result.language}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 rounded-md border border-[#183024] bg-[#050a07] px-2.5 py-1 text-xs text-[#6b8279] hover:text-[#d6ecd9] hover:border-[#183024] transition-all focus:outline-none focus-visible:ring-1 focus-visible:ring-[#00ff88]"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 2v9M5 8l3 3 3-3M2 13h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Download
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-md border border-[#183024] bg-[#050a07] px-2.5 py-1 text-xs text-[#6b8279] hover:text-[#d6ecd9] hover:border-[#183024] transition-all focus:outline-none focus-visible:ring-1 focus-visible:ring-[#00ff88]"
            >
              {copied ? (
                <>
                  <svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M2 8l4 4 8-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <rect x="5" y="5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M11 5V4a1 1 0 00-1-1H4a1 1 0 00-1 1v6a1 1 0 001 1h1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Code */}
        <pre className="overflow-x-auto px-4 py-4 text-sm font-mono text-[#d6ecd9] leading-relaxed max-h-[380px] overflow-y-auto">
          <code>{result.config}</code>
        </pre>
      </div>

      {/* Integration instructions */}
      <div className="rounded-xl border border-[#183024] bg-[#050a07] px-4 py-4 space-y-3">
        <p className="text-sm font-medium text-[#d6ecd9]">Integration instructions</p>

        <ol className="space-y-2 text-sm text-[#6b8279]">
          <li className="flex gap-2">
            <span className="shrink-0 flex h-5 w-5 items-center justify-center rounded-full bg-[#00ff88]/15 text-[#00ff88] text-xs font-medium">
              1
            </span>
            {fw.installNote}
          </li>
          <li className="flex gap-2">
            <span className="shrink-0 flex h-5 w-5 items-center justify-center rounded-full bg-[#00ff88]/15 text-[#00ff88] text-xs font-medium">
              2
            </span>
            Start a Celestia light node on{' '}
            <strong className="text-[#d6ecd9]">{NETWORKS[activeNetwork]?.name}</strong> and fill in your{' '}
            <code className="rounded bg-[#0a1510] px-1 py-0.5 text-xs text-[#00ff88]">auth_token</code>
          </li>
          <li className="flex gap-2">
            <span className="shrink-0 flex h-5 w-5 items-center justify-center rounded-full bg-[#00ff88]/15 text-[#00ff88] text-xs font-medium">
              3
            </span>
            <span>
              {fw.cliNote}
            </span>
          </li>
        </ol>

        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-300/80">
          <span className="font-medium text-amber-300">Note: </span>
          Replace <code className="bg-amber-500/10 px-1 rounded">auth_token</code> with the JWT from{' '}
          <code className="bg-amber-500/10 px-1 rounded">cel-key</code> before running on mainnet.
        </div>
      </div>
    </div>
  );
}
