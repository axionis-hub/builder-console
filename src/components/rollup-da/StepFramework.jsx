import React from 'react';
import { Wrench } from 'lucide-react';

// Framework metadata
const FRAMEWORKS = [
  {
    id: 'rollkit',
    name: 'Rollkit',
    image: null, // no public CDN logo available
    description: 'Sovereign rollup framework — best for new chains',
    recommended: 'Custom sovereign rollups, early-stage chains',
    badge: 'Sovereign',
    badgeColor: 'bg-[#00ff88]/15 text-[#00ff88] border-[#00ff88]/30',
    docs: 'https://rollkit.dev/tutorials/celestia-da',
  },
  {
    id: 'opstack',
    name: 'OP Stack',
    image: 'https://cryptologos.cc/logos/optimism-ethereum-op-logo.png?v=040',
    description: 'Optimistic rollup — production-grade with Celestia DA',
    recommended: 'EVM-compatible optimistic rollups',
    badge: 'Optimistic',
    badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    docs: 'https://docs.celestia.org/developers/op-stack-integration',
  },
  {
    id: 'arbitrum',
    name: 'Arbitrum Orbit',
    image: 'https://cryptologos.cc/logos/arbitrum-arb-logo.png?v=040',
    description: 'Arbitrum L3 — leverage Celestia for data availability',
    recommended: 'Arbitrum-based L3s and app-chains',
    badge: 'L3 / Orbit',
    badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    docs: 'https://docs.celestia.org/developers/arbitrum-integration',
  },
];

/**
 * Step 1 — Framework Selection
 *
 * Props:
 *   selected {string}           Currently selected framework ID
 *   onSelect {(id: string) => void}
 */
export default function StepFramework({ selected, onSelect }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#d6ecd9] mb-1">Choose a rollup framework</h2>
        <p className="text-sm text-[#6b8279]">
          Select the framework that powers your rollup. This determines which configuration format is generated.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-3">
        {FRAMEWORKS.map((fw) => {
          const isSelected = selected === fw.id;
          return (
            <button
              key={fw.id}
              type="button"
              onClick={() => onSelect(fw.id)}
              className={[
                'relative flex flex-col gap-4 rounded-xl border p-5 text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff88]',
                isSelected
                  ? 'border-[#00ff88] bg-[#00ff88]/10 shadow-lg shadow-[#00ff88]/10'
                  : 'border-[#183024] bg-[#050a07] hover:border-[#183024] hover:bg-[#0a1510]',
              ].join(' ')}
              aria-pressed={isSelected}
            >
              {/* Selected indicator */}
              {isSelected && (
                <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#00ff88]">
                  <svg className="h-3 w-3 text-black" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}

              {/* Icon */}
              {fw.image ? (
                <img src={fw.image} alt={fw.name} className="w-8 h-8 object-contain" />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-[#00ff88]/15 flex items-center justify-center">
                  <Wrench className="w-5 h-5 text-[#00ff88]" />
                </div>
              )}

              {/* Name + badge */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-semibold text-[#d6ecd9]">{fw.name}</span>
                <span className={`rounded border px-2 py-0.5 text-xs font-medium ${fw.badgeColor}`}>
                  {fw.badge}
                </span>
              </div>

              {/* Description */}
              <p className="text-sm text-[#6b8279] leading-relaxed">{fw.description}</p>

              {/* Recommended for */}
              <div className="mt-auto pt-2 border-t border-[#183024]">
                <p className="text-xs text-[#4a5d54]">
                  <span className="text-[#6b8279] font-medium">Recommended for: </span>
                  {fw.recommended}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Docs link for selected framework */}
      {selected && (
        <div className="rounded-lg border border-[#183024] bg-[#050a07] px-4 py-3 text-sm text-[#6b8279]">
          <span className="font-medium text-[#d6ecd9]">
            {FRAMEWORKS.find((f) => f.id === selected)?.name}
          </span>{' '}
          — integration guide:{' '}
          <a
            href={FRAMEWORKS.find((f) => f.id === selected)?.docs}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#00ff88] underline underline-offset-2 hover:text-[#4ade80] transition-colors"
          >
            {FRAMEWORKS.find((f) => f.id === selected)?.docs}
          </a>
        </div>
      )}
    </div>
  );
}
