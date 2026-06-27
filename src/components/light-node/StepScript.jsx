import React, { useState, useMemo } from 'react';
import { Download, ChevronDown, ChevronRight, BookOpen } from 'lucide-react';
import CopyBlock from '../CopyBlock.jsx';
import Button from '../Button.jsx';
import { generateInstallScript, getScriptSteps } from '../../utils/scriptGenerator.js';
import { NETWORKS } from '../../data/networks.js';

const OS_LABEL = {
  ubuntu: 'Ubuntu / Debian',
  macos: 'macOS',
  windows: 'Windows (WSL2)',
};

/**
 * Step 3 — Script generation, display, and explanation.
 *
 * Props:
 *   os          {string}   Selected OS key
 *   networkKey  {string}   Selected network key
 *   onVerify    {() => void}  Opens the HealthCheck widget
 */
export default function StepScript({ os, networkKey, onVerify }) {
  const [expandedStep, setExpandedStep] = useState(null);

  const script = useMemo(
    () => generateInstallScript(os, networkKey),
    [os, networkKey]
  );

  const steps = useMemo(() => getScriptSteps(os), [os]);
  const network = NETWORKS[networkKey];

  /** Download script as a .sh file */
  const handleDownload = () => {
    const blob = new Blob([script], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `axionis-celestia-light-${networkKey}.sh`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-[#d6ecd9] mb-1">Your install script is ready</h2>
        <p className="text-sm text-[#6b8279]">
          Copy or download the script below. Run it on your{' '}
          <span className="text-[#d6ecd9] font-medium">{OS_LABEL[os]}</span> machine to install
          and start a Celestia light node on{' '}
          <span className="text-[#d6ecd9] font-medium">{network?.name}</span>.
        </p>
      </div>

      {/* Summary bar */}
      <div className="flex flex-wrap gap-4 p-4 rounded-xl border border-[#183024] bg-[#050a07]">
        <SummaryItem label="OS" value={OS_LABEL[os]} />
        <SummaryItem label="Network" value={network?.name} />
        <SummaryItem label="Chain ID" value={network?.chainId} mono />
        <SummaryItem label="Node type" value="Light node" />
        <SummaryItem label="celestia-node" value="v0.20.4" mono />
      </div>

      {/* Script block + actions */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#d6ecd9]">install.sh</h3>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
              text-[#6b8279] border border-[#183024] bg-transparent
              hover:text-[#d6ecd9] hover:border-[#183024] transition-all duration-150"
          >
            <Download size={13} />
            Download .sh
          </button>
        </div>

        <CopyBlock
          code={script}
          language="bash"
          label={`axionis-celestia-light-${networkKey}.sh`}
        />
      </div>

      {/* Step-by-step explanation */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen size={16} className="text-[#00ff88]" />
          <h3 className="text-sm font-semibold text-[#d6ecd9]">What this script does</h3>
        </div>

        <div className="rounded-xl border border-[#183024] overflow-hidden divide-y divide-[#183024]">
          {steps.map((step, i) => {
            const isOpen = expandedStep === i;
            return (
              <div key={i}>
                {/* Row — button for accessibility */}
                <button
                  type="button"
                  onClick={() => setExpandedStep(isOpen ? null : i)}
                  className="w-full flex items-center gap-3 px-5 py-4 text-left bg-[#050a07]
                    hover:bg-[#050a07] transition-colors duration-100"
                >
                  {/* Step number */}
                  <span className="shrink-0 flex items-center justify-center w-6 h-6 rounded-full
                    bg-[#00ff88]/15 text-[#00ff88] text-xs font-bold font-mono">
                    {i + 1}
                  </span>

                  <span className="flex-1 text-sm font-medium text-[#d6ecd9]">{step.label}</span>

                  {isOpen
                    ? <ChevronDown size={15} className="shrink-0 text-[#4a5d54]" />
                    : <ChevronRight size={15} className="shrink-0 text-[#4a5d54]" />
                  }
                </button>

                {/* Expanded detail — inline below the row */}
                {isOpen && (
                  <div className="flex gap-3 px-5 pb-4 pt-2 bg-[#000000] border-t border-[#183024]">
                    <span className="shrink-0 w-6" />
                    <p className="text-sm text-[#6b8279] leading-relaxed">{step.detail}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Verify installation CTA */}
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-[#d6ecd9] mb-1">
              Already running your node?
            </h3>
            <p className="text-sm text-[#6b8279]">
              Open the health monitor to verify your node is online, check sync progress, and
              confirm Data Availability sampling is active.
            </p>
          </div>
          <Button variant="secondary" onClick={onVerify} className="shrink-0">
            Verify installation
          </Button>
        </div>
      </div>
    </div>
  );
}

function SummaryItem({ label, value, mono = false }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-medium text-[#4a5d54] uppercase tracking-wider">{label}</span>
      <span className={`text-sm text-[#d6ecd9] ${mono ? 'font-mono' : 'font-medium'}`}>{value}</span>
    </div>
  );
}
