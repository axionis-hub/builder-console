import React from 'react';

const OS_OPTIONS = [
  {
    id: 'ubuntu',
    label: 'Ubuntu / Debian',
    image: 'https://assets.ubuntu.com/v1/29985a98-ubuntu-logo32.png',
    description: 'Recommended for servers and VPS. Tested on Ubuntu 20.04+, Debian 11+.',
    tags: ['apt', 'amd64'],
  },
  {
    id: 'macos',
    label: 'macOS',
    image: 'https://img.icons8.com/ios-filled/100/ffffff/mac-os.png',
    description: 'Supports Apple Silicon (M1/M2/M3) and Intel Macs via Homebrew.',
    tags: ['arm64', 'amd64', 'Homebrew'],
  },
  {
    id: 'windows',
    label: 'Windows (WSL2)',
    image: 'https://img.icons8.com/fluency/96/windows-11.png',
    description: 'Runs inside Windows Subsystem for Linux 2. Windows 10 21H2+ or Windows 11 required.',
    tags: ['WSL2', 'Ubuntu layer'],
  },
];

const SYS_REQS = [
  { label: 'RAM', value: '4 GB minimum, 8 GB recommended' },
  { label: 'Disk', value: '50 GB SSD (fast random I/O required)' },
  { label: 'Network', value: 'Stable internet connection, 10 Mbps+' },
  { label: 'Uptime', value: '99%+ recommended for DA sampling' },
];

/**
 * Step 1 — OS selection
 *
 * Props:
 *   selected {string}              Currently selected OS ID ('ubuntu'|'macos'|'windows')
 *   onSelect {(id: string) => void}
 */
export default function StepOS({ selected, onSelect }) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-[#d6ecd9] mb-1">Choose your operating system</h2>
        <p className="text-sm text-[#6b8279]">
          The install script will be tailored to your OS. Select the environment where the light node will run.
        </p>
      </div>

      {/* OS cards */}
      <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-3">
        {OS_OPTIONS.map(({ id, label, image, description, tags }) => {
          const isSelected = selected === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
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

              {/* Icon */}
              <img src={image} alt={label} className="w-10 h-10 object-contain" />

              {/* Label */}
              <p className="text-base font-semibold text-[#d6ecd9]">{label}</p>

              {/* Description */}
              <p className="text-sm text-[#6b8279] leading-relaxed flex-1">{description}</p>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mt-auto pt-3 border-t border-[#183024]/60">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-md text-xs font-mono font-medium
                      bg-[#0a4027]/50 text-[#00ff88] border border-[#183024]/30"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* System requirements */}
      <div className="rounded-xl border border-[#183024] bg-[#050a07] p-5">
        <h3 className="text-sm font-semibold text-[#d6ecd9] mb-4">System requirements</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {SYS_REQS.map(({ label, value }) => (
            <div key={label} className="flex gap-3">
              <span className="shrink-0 mt-0.5 w-2 h-2 rounded-full bg-[#00ff88] self-start translate-y-1.5" />
              <div>
                <span className="text-xs font-medium text-[#6b8279]">{label}: </span>
                <span className="text-xs text-[#d6ecd9]">{value}</span>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-[#4a5d54] leading-relaxed">
          Light nodes perform Data Availability sampling without storing the full chain history.
          Storage requirements will grow ~1–2 GB per month at current Celestia block rates.
        </p>
      </div>
    </div>
  );
}
