import React from 'react';
import { NETWORK_LIST } from '../../data/networks.js';
import StatusBadge from '../StatusBadge.jsx';

const CELESTIA_LOGO = 'https://raw.githubusercontent.com/cosmos/chain-registry/master/celestia/images/celestia.png';

const NETWORK_META = {
  mocha: {
    recommended: true,
    recommendedLabel: 'Recommended for devs',
    note: 'Free faucet tokens available at https://faucet.celestia-mocha.com',
  },
  arabica: {
    recommended: false,
    note: 'Frequent network resets — ideal for rapid iteration and protocol experiments.',
  },
  mainnet: {
    recommended: false,
    note: 'Use for production workloads and live DA submissions. Real TIA token required.',
  },
};

/**
 * Step 2 — Network selection
 *
 * Props:
 *   selected {string}              Currently selected network key ('mocha'|'arabica'|'mainnet')
 *   onSelect {(key: string) => void}
 */
export default function StepNetwork({ selected, onSelect }) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-[#d6ecd9] mb-1">Select a Celestia network</h2>
        <p className="text-sm text-[#6b8279]">
          Your light node will connect to this network and begin Data Availability sampling immediately.
        </p>
      </div>

      {/* Network cards */}
      <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-3">
        {NETWORK_LIST.map((network) => {
          const meta = NETWORK_META[network.key];
          if (!meta) return null;
          const { recommended, recommendedLabel, note } = meta;
          const isSelected = selected === network.key;

          return (
            <button
              key={network.key}
              type="button"
              onClick={() => onSelect(network.key)}
              aria-pressed={isSelected}
              className={[
                'relative flex flex-col gap-4 rounded-xl border p-5 text-left transition-all duration-150',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff88]',
                isSelected
                  ? 'border-[#00ff88] bg-[#00ff88]/10 shadow-lg shadow-[#00ff88]/10'
                  : 'border-[#183024] bg-[#050a07] hover:border-[#183024] hover:bg-[#0a1510]',
              ].join(' ')}
            >
              {/* Selected checkmark */}
              {isSelected && (
                <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#00ff88]">
                  <svg className="h-3 w-3 text-white" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}

              {/* Recommended badge */}
              {recommended && (
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md text-[10px] font-semibold
                  bg-[#00ff88]/15 text-black border border-[#00ff88]/40">
                  {recommendedLabel}
                </span>
              )}

              {/* Top spacer if recommended badge present */}
              {recommended && <div className="h-2" />}

              {/* Icon */}
              <img src={CELESTIA_LOGO} alt="Celestia" className="w-10 h-10 object-contain" />

              {/* Name + status */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-semibold text-[#d6ecd9]">{network.name}</span>
                <StatusBadge status={network.status} />
              </div>

              {/* Chain ID */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#4a5d54]">Chain ID:</span>
                <code className="text-xs font-mono text-[#00ff88] bg-[#0a4027]/40 px-1.5 py-0.5 rounded">
                  {network.chainId}
                </code>
              </div>

              {/* Description */}
              <p className="text-sm text-[#6b8279] leading-relaxed flex-1">{network.description}</p>

              {/* Note */}
              <div className="mt-auto pt-3 border-t border-[#183024]/60">
                <p className="text-xs text-[#4a5d54] leading-relaxed">{note}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* RPC info for selected network */}
      {selected && (() => {
        const net = NETWORK_LIST.find((n) => n.key === selected);
        if (!net) return null;
        return (
          <div className="rounded-xl border border-[#183024] bg-[#050a07] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#d6ecd9]">{net.name} — endpoints</h3>
            <div className="grid gap-2 sm:grid-cols-1 md:grid-cols-2">
              <div>
                <p className="text-xs text-[#4a5d54] mb-1">RPC (Consensus)</p>
                <code className="text-xs font-mono text-[#d6ecd9] bg-[#000000] border border-[#183024] px-3 py-1.5 rounded-lg block truncate">
                  {net.rpcEndpoint}
                </code>
              </div>
              <div>
                <p className="text-xs text-[#4a5d54] mb-1">Bridge endpoint</p>
                <code className="text-xs font-mono text-[#d6ecd9] bg-[#000000] border border-[#183024] px-3 py-1.5 rounded-lg block truncate">
                  {net.bridgeEndpoint}
                </code>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
