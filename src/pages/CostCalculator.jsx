import { useState, useEffect, useMemo, useCallback } from 'react';
import { Calculator, TrendingDown, DollarSign, Zap, ArrowDown, RefreshCw, Wifi, WifiOff } from 'lucide-react';

// ─── Fetch live prices from our backend ──────────────────────────────────────

async function fetchPrices() {
  const res = await fetch('/api/prices');
  if (!res.ok) throw new Error('Failed to fetch prices');
  return res.json();
}

// ─── Constants ───────────────────────────────────────────────────────────────

const CELESTIA_GAS_PER_BYTE = 8;
const CELESTIA_MIN_GAS = 21000;
const ETH_GAS_PER_BYTE = 16; // non-zero calldata byte
const EIP4844_BLOB_GAS = 131072;
const EIP4844_MAX_BLOB_SIZE = 131072; // 128 KB
const CELESTIA_MAX_BLOB_BYTES = 2 * 1024 * 1024;
const CELESTIA_BLOCK_BYTES = 8 * 1024 * 1024;

// ─── Calculation functions ───────────────────────────────────────────────────

function calcCelestiaCost(blobSizeBytes, blobsPerPeriod, gasPrice, tiaPrice) {
  const gasPerBlob = Math.max(CELESTIA_MIN_GAS, blobSizeBytes * CELESTIA_GAS_PER_BYTE);
  const tiaCostPerBlob = gasPerBlob * gasPrice * 1e-6; // utia → TIA
  const totalTia = tiaCostPerBlob * blobsPerPeriod;
  const totalUsd = totalTia * tiaPrice;
  return { gasPerBlob, tiaCostPerBlob, totalTia, totalUsd };
}

function calcEthCalldataCost(blobSizeBytes, blobsPerPeriod, gasGwei, ethPrice) {
  const gasPerBlob = blobSizeBytes * ETH_GAS_PER_BYTE;
  const ethCostPerBlob = gasPerBlob * gasGwei * 1e-9;
  const totalEth = ethCostPerBlob * blobsPerPeriod;
  const totalUsd = totalEth * ethPrice;
  return { gasPerBlob, ethCostPerBlob, totalEth, totalUsd };
}

function calcEip4844Cost(blobSizeBytes, blobsPerPeriod, blobGasGwei, ethPrice) {
  const blobsNeeded = Math.ceil(blobSizeBytes / EIP4844_MAX_BLOB_SIZE);
  const gasPerSubmission = blobsNeeded * EIP4844_BLOB_GAS;
  const ethCostPerSubmission = gasPerSubmission * blobGasGwei * 1e-9;
  const totalEth = ethCostPerSubmission * blobsPerPeriod;
  const totalUsd = totalEth * ethPrice;
  return { blobsNeeded, gasPerSubmission, ethCostPerSubmission, totalEth, totalUsd };
}

// ─── Formatting ──────────────────────────────────────────────────────────────

function fmtUsd(n) {
  if (n < 0.01) return `$${n.toFixed(6)}`;
  if (n < 1) return `$${n.toFixed(4)}`;
  if (n < 10) return `$${n.toFixed(2)}`;
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
function fmtTia(n) {
  if (n < 0.000001) return n.toExponential(3) + ' TIA';
  if (n < 0.01) return n.toFixed(6) + ' TIA';
  if (n < 1) return n.toFixed(4) + ' TIA';
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) + ' TIA';
}
function fmtEth(n) {
  if (n < 0.000001) return n.toExponential(3) + ' ETH';
  if (n < 0.01) return n.toFixed(6) + ' ETH';
  if (n < 1) return n.toFixed(4) + ' ETH';
  return n.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 6 }) + ' ETH';
}
function fmtGas(g) { return g.toLocaleString('en-US'); }
function fmtBytes(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(2)} MB`;
}

// ─── UI helpers ──────────────────────────────────────────────────────────────

const FREQ_OPTIONS = [
  { label: 'Every block (~12s)', seconds: 12 },
  { label: 'Every minute', seconds: 60 },
  { label: 'Every 10 min', seconds: 600 },
  { label: 'Every hour', seconds: 3600 },
  { label: 'Custom', seconds: null },
];
const PERIOD_OPTIONS = [
  { label: '1 Day', seconds: 86400 },
  { label: '1 Week', seconds: 604800 },
  { label: '1 Month', seconds: 2592000 },
  { label: '1 Year', seconds: 31536000 },
];

function PillSelector({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(opt => {
        const active = opt.label === value;
        return (
          <button
            key={opt.label}
            onClick={() => onChange(opt.label)}
            className={`px-3 py-1.5 rounded-full text-sm border transition-all duration-150 ${
              active
                ? 'bg-[#00ff88]/10 border-[#00ff88] text-[#00ff88]'
                : 'bg-[#050a07] border-[#183024] text-[#8aad8e] hover:border-[#00ff88]/40 hover:text-[#d6ecd9]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function CostCalculator() {
  // Live prices
  const [prices, setPrices] = useState(null);
  const [pricesLoading, setPricesLoading] = useState(true);
  const [pricesError, setPricesError] = useState(null);

  const loadPrices = useCallback(() => {
    setPricesLoading(true);
    fetchPrices()
      .then(p => { setPrices(p); setPricesError(null); })
      .catch(e => setPricesError(e.message))
      .finally(() => setPricesLoading(false));
  }, []);

  useEffect(() => {
    loadPrices();
    const t = setInterval(loadPrices, 120_000); // refresh every 2 min
    return () => clearInterval(t);
  }, [loadPrices]);

  const tiaPrice = prices?.tiaUsd ?? 3.50;
  const ethPrice = prices?.ethUsd ?? 3800;
  const celestiaGasPrice = prices?.celestiaGasPrice ?? 0.002;
  const ethGasGwei = prices?.ethGasGwei ?? 30;
  const eip4844GasGwei = prices?.eip4844BlobGasGwei ?? 1;
  const isLive = prices?.live === true;

  // Inputs
  const [blobSizeValue, setBlobSizeValue] = useState(100);
  const [blobSizeUnit, setBlobSizeUnit] = useState('KB');
  const [freqKey, setFreqKey] = useState('Every minute');
  const [customFreqValue, setCustomFreqValue] = useState(30);
  const [customFreqUnit, setCustomFreqUnit] = useState('seconds');
  const [periodKey, setPeriodKey] = useState('1 Month');

  // Derived
  const blobSizeBytes = useMemo(() => {
    const m = { bytes: 1, KB: 1024, MB: 1048576 };
    const v = parseFloat(blobSizeValue) || 0;
    return Math.max(1, Math.round(v * (m[blobSizeUnit] ?? 1)));
  }, [blobSizeValue, blobSizeUnit]);

  const sliderKb = useMemo(() => blobSizeBytes / 1024, [blobSizeBytes]);

  const freqSeconds = useMemo(() => {
    const opt = FREQ_OPTIONS.find(o => o.label === freqKey);
    if (opt?.seconds) return opt.seconds;
    const m = { seconds: 1, minutes: 60, hours: 3600 };
    return Math.max(1, customFreqValue * (m[customFreqUnit] ?? 1));
  }, [freqKey, customFreqValue, customFreqUnit]);

  const periodSeconds = useMemo(() => {
    return PERIOD_OPTIONS.find(o => o.label === periodKey)?.seconds ?? 2592000;
  }, [periodKey]);

  const blobsPerPeriod = useMemo(() => Math.floor(periodSeconds / freqSeconds), [periodSeconds, freqSeconds]);

  const celestia = useMemo(() => calcCelestiaCost(blobSizeBytes, blobsPerPeriod, celestiaGasPrice, tiaPrice), [blobSizeBytes, blobsPerPeriod, celestiaGasPrice, tiaPrice]);
  const calldata = useMemo(() => calcEthCalldataCost(blobSizeBytes, blobsPerPeriod, ethGasGwei, ethPrice), [blobSizeBytes, blobsPerPeriod, ethGasGwei, ethPrice]);
  const eip4844 = useMemo(() => calcEip4844Cost(blobSizeBytes, blobsPerPeriod, eip4844GasGwei, ethPrice), [blobSizeBytes, blobsPerPeriod, eip4844GasGwei, ethPrice]);

  const savingsVsCalldata = calldata.totalUsd - celestia.totalUsd;
  const multiplierVsCalldata = calldata.totalUsd > 0 ? calldata.totalUsd / Math.max(celestia.totalUsd, 0.000001) : 0;
  const multiplierVsEip4844 = eip4844.totalUsd > 0 ? eip4844.totalUsd / Math.max(celestia.totalUsd, 0.000001) : 0;
  const totalDataBytes = blobSizeBytes * blobsPerPeriod;
  const sizeBarPct = Math.min(100, (blobSizeBytes / CELESTIA_BLOCK_BYTES) * 100);
  const blobFraction = blobSizeBytes / CELESTIA_MAX_BLOB_BYTES;

  function handleSliderChange(kbValue) {
    const m = { bytes: 1, KB: 1024, MB: 1048576 };
    const bytes = kbValue * 1024;
    setBlobSizeValue(parseFloat((bytes / m[blobSizeUnit]).toPrecision(4)));
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#d6ecd9] px-4 py-8">
      <div className="mx-auto max-w-5xl space-y-8">

        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#00ff88]/10 border border-[#00ff88]/20">
              <Calculator className="w-5 h-5 text-[#00ff88]" />
            </div>
            <h1 className="text-2xl font-bold text-[#d6ecd9]">DA Cost Calculator</h1>
          </div>
          <p className="text-[#8aad8e] text-sm max-w-2xl">
            Compare data availability costs across Celestia, Ethereum calldata, and EIP-4844 blobs. Prices update automatically from CoinGecko.
          </p>
        </div>

        {/* Live price bar */}
        <div className="flex items-center gap-4 flex-wrap rounded-lg border border-[#183024] bg-[#050a07] px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#4a6b4f]">TIA</span>
            <span className="font-mono text-[#d6ecd9] font-medium">${tiaPrice.toFixed(2)}</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#4a6b4f]">ETH</span>
            <span className="font-mono text-[#d6ecd9] font-medium">${ethPrice.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#4a6b4f]">Celestia gas</span>
            <span className="font-mono text-[#d6ecd9]">{celestiaGasPrice} utia</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#4a6b4f]">Eth gas</span>
            <span className="font-mono text-[#d6ecd9]">{ethGasGwei} gwei</span>
          </div>
          <button onClick={loadPrices} className="ml-auto text-[#4a6b4f] hover:text-[#00ff88] transition-colors" title="Refresh prices">
            <RefreshCw className={`w-3.5 h-3.5 ${pricesLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Input Parameters */}
        <div className="rounded-xl border border-[#183024] bg-[#050a07] p-6 space-y-7">
          <h2 className="text-[#00ff88] font-semibold text-sm uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-4 h-4" /> Input Parameters
          </h2>

          {/* Blob Size */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-[#d6ecd9]">Blob Size</label>
            <div className="flex items-center gap-3">
              <input type="text" inputMode="decimal" value={blobSizeValue}
                onChange={e => {
                  const v = e.target.value;
                  if (v === '' || v === '0') { setBlobSizeValue(''); return; }
                  const n = parseFloat(v);
                  if (!isNaN(n) && n >= 0) setBlobSizeValue(v);
                }}
                className="w-36 bg-[#0a120b] border border-[#183024] rounded-xl px-4 py-3 text-[#d6ecd9] text-lg font-mono font-bold focus:outline-none focus:border-[#00ff88]/60 transition-colors" />
              <div className="flex rounded-xl border border-[#183024] overflow-hidden">
                {['bytes', 'KB', 'MB'].map(u => (
                  <button key={u} onClick={() => setBlobSizeUnit(u)}
                    className={`px-4 py-3 text-sm font-semibold transition-all ${
                      blobSizeUnit === u
                        ? 'bg-[#00ff88]/15 text-[#00ff88] border-r border-[#00ff88]/20'
                        : 'bg-[#0a120b] text-[#4a6b4f] border-r border-[#183024] hover:text-[#8aad8e]'
                    }`}
                    style={u === 'MB' ? { borderRight: 'none' } : {}}
                  >{u}</button>
                ))}
              </div>
            </div>
            <div className="space-y-2 mt-4">
              <div className="relative">
                <input type="range" min="1" max="10240" step="1"
                  value={Math.min(10240, Math.max(1, sliderKb))}
                  onChange={e => handleSliderChange(parseFloat(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #00ff88 0%, #00ff88 ${(Math.min(10240, Math.max(1, sliderKb)) / 10240 * 100)}%, #183024 ${(Math.min(10240, Math.max(1, sliderKb)) / 10240 * 100)}%, #183024 100%)`,
                    WebkitAppearance: 'none',
                  }} />
              </div>
              <div className="flex justify-between text-xs text-[#4a6b4f] font-mono">
                <span>1 KB</span><span>1 MB</span><span>10 MB</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#4a6b4f]">
                <span>Size relative to Celestia block (~8 MB)</span>
                <span className="text-[#8aad8e]">{fmtBytes(blobSizeBytes)}</span>
              </div>
              <div className="h-2 rounded-full bg-[#0a120b] border border-[#183024] overflow-hidden">
                <div className="h-full rounded-full bg-[#00ff88] transition-all duration-200" style={{ width: `${sizeBarPct}%` }} />
              </div>
              <div className="text-xs text-[#4a6b4f]">
                {blobFraction <= 1 ? 'Fits in 1 Celestia blob (max 2 MB each)' : `Requires ${Math.ceil(blobFraction)} Celestia blobs`}
                {' · '}{sizeBarPct.toFixed(1)}% of one block capacity
              </div>
            </div>
          </div>

          {/* Frequency */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-[#d6ecd9]">How often does your rollup post blobs?</label>
            <PillSelector options={FREQ_OPTIONS} value={freqKey} onChange={setFreqKey} />
            {freqKey === 'Custom' && (
              <div className="flex gap-2 mt-2">
                <input type="number" min="1" value={customFreqValue}
                  onChange={e => setCustomFreqValue(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-24 bg-[#0a120b] border border-[#183024] rounded-lg px-3 py-2 text-[#d6ecd9] text-sm focus:outline-none focus:border-[#00ff88]/60 transition-colors" />
                <select value={customFreqUnit} onChange={e => setCustomFreqUnit(e.target.value)}
                  className="bg-[#0a120b] border border-[#183024] rounded-lg px-3 py-2 text-[#d6ecd9] text-sm focus:outline-none focus:border-[#00ff88]/60 transition-colors">
                  <option value="seconds">seconds</option>
                  <option value="minutes">minutes</option>
                  <option value="hours">hours</option>
                </select>
                <span className="self-center text-xs text-[#4a6b4f]">= every {freqSeconds}s</span>
              </div>
            )}
          </div>

          {/* Period */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-[#d6ecd9]">Calculate costs over:</label>
            <PillSelector options={PERIOD_OPTIONS} value={periodKey} onChange={setPeriodKey} />
            <p className="text-xs text-[#4a6b4f]">
              {blobsPerPeriod.toLocaleString()} blob submissions · {fmtBytes(totalDataBytes)} total data
            </p>
          </div>
        </div>

        {/* Cost Comparison */}
        <div className="space-y-4">
          <h2 className="text-[#00ff88] font-semibold text-sm uppercase tracking-wider flex items-center gap-2">
            <DollarSign className="w-4 h-4" /> Cost Comparison
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Celestia */}
            <div className="rounded-xl border border-[#00ff88]/40 bg-[#050a07] p-5 shadow-[0_0_20px_rgba(0,255,136,0.1)] flex flex-col gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#00ff88]">Celestia DA</div>
                <div className="text-3xl font-bold text-[#d6ecd9] mt-2">{fmtUsd(celestia.totalUsd)}</div>
                <div className="text-xs text-[#4a6b4f]">per {periodKey.toLowerCase()}</div>
              </div>
              <div className="space-y-1.5 text-sm border-t border-[#183024] pt-3">
                <div className="flex justify-between"><span className="text-[#4a6b4f]">Per blob</span><span className="text-[#8aad8e]">{fmtTia(celestia.tiaCostPerBlob)}</span></div>
                <div className="flex justify-between"><span className="text-[#4a6b4f]">Gas/blob</span><span className="text-[#8aad8e]">{fmtGas(celestia.gasPerBlob)}</span></div>
                <div className="flex justify-between"><span className="text-[#4a6b4f]">Total TIA</span><span className="text-[#d6ecd9] font-medium">{fmtTia(celestia.totalTia)}</span></div>
              </div>
              <div className="rounded-lg bg-[#00ff88]/5 border border-[#00ff88]/20 px-3 py-2 text-xs text-[#00ff88] font-medium">
                {multiplierVsCalldata >= 2 ? `${multiplierVsCalldata.toFixed(0)}x cheaper vs calldata` : 'Most affordable option'}
              </div>
            </div>

            {/* Eth Calldata */}
            <div className="rounded-xl border border-[#183024] bg-[#050a07] p-5 flex flex-col gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#8aad8e]">Eth Calldata</div>
                <div className="text-3xl font-bold text-[#d6ecd9] mt-2">{fmtUsd(calldata.totalUsd)}</div>
                <div className="text-xs text-[#4a6b4f]">per {periodKey.toLowerCase()}</div>
              </div>
              <div className="space-y-1.5 text-sm border-t border-[#183024] pt-3">
                <div className="flex justify-between"><span className="text-[#4a6b4f]">Gas/byte</span><span className="text-[#8aad8e]">~{ETH_GAS_PER_BYTE} gas</span></div>
                <div className="flex justify-between"><span className="text-[#4a6b4f]">Gas/blob</span><span className="text-[#8aad8e]">{fmtGas(calldata.gasPerBlob)}</span></div>
                <div className="flex justify-between"><span className="text-[#4a6b4f]">Total ETH</span><span className="text-[#d6ecd9] font-medium">{fmtEth(calldata.totalEth)}</span></div>
              </div>
              <div className="rounded-lg bg-[#183024]/60 border border-[#183024] px-3 py-2 text-xs text-[#8aad8e]">
                Baseline — most expensive option
              </div>
            </div>

            {/* EIP-4844 */}
            <div className="rounded-xl border border-[#183024] bg-[#050a07] p-5 flex flex-col gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#8aad8e]">EIP-4844 Blobs</div>
                <div className="text-3xl font-bold text-[#d6ecd9] mt-2">{fmtUsd(eip4844.totalUsd)}</div>
                <div className="text-xs text-[#4a6b4f]">per {periodKey.toLowerCase()}</div>
              </div>
              <div className="space-y-1.5 text-sm border-t border-[#183024] pt-3">
                <div className="flex justify-between"><span className="text-[#4a6b4f]">Blobs/submit</span><span className="text-[#8aad8e]">{eip4844.blobsNeeded}</span></div>
                <div className="flex justify-between"><span className="text-[#4a6b4f]">Gas/submit</span><span className="text-[#8aad8e]">{fmtGas(eip4844.gasPerSubmission)}</span></div>
                <div className="flex justify-between"><span className="text-[#4a6b4f]">Total ETH</span><span className="text-[#d6ecd9] font-medium">{fmtEth(eip4844.totalEth)}</span></div>
              </div>
              <div className="rounded-lg bg-[#183024]/60 border border-[#183024] px-3 py-2 text-xs text-[#8aad8e]">
                {multiplierVsEip4844 >= 2 ? `Celestia is ${multiplierVsEip4844.toFixed(0)}x cheaper` : 'Better than calldata'}
              </div>
            </div>
          </div>
        </div>

        {/* Savings Summary */}
        <div className="rounded-xl border border-[#00ff88]/20 bg-[#050a07] p-6 space-y-5">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-[#00ff88]" />
            <h2 className="text-[#00ff88] font-semibold text-sm uppercase tracking-wider">Savings Summary</h2>
          </div>
          {savingsVsCalldata > 0 ? (
            <div className="space-y-1">
              <p className="text-[#8aad8e] text-sm">
                Celestia saves you{' '}
                <span className="text-[#00ff88] font-bold text-3xl" style={{ textShadow: '0 0 12px rgba(0,255,136,0.4)' }}>
                  {fmtUsd(savingsVsCalldata)}
                </span>{' '}
                compared to Ethereum calldata
              </p>
              <p className="text-[#4a6b4f] text-sm">
                That's <span className="text-[#00ff88] font-semibold">{multiplierVsCalldata.toFixed(0)}x cheaper</span> per byte of DA over {periodKey.toLowerCase()}
              </p>
            </div>
          ) : (
            <p className="text-[#8aad8e] text-sm">Adjust parameters above to see the cost comparison.</p>
          )}

          <div className="rounded-lg border border-[#183024] overflow-hidden">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-[#183024]">
                <tr className="bg-[#0a120b]/50">
                  <td className="px-4 py-2.5 text-[#4a6b4f]">Total blobs per period</td>
                  <td className="px-4 py-2.5 text-right text-[#d6ecd9] font-medium">{blobsPerPeriod.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-[#4a6b4f]">Total data posted</td>
                  <td className="px-4 py-2.5 text-right text-[#d6ecd9] font-medium">{fmtBytes(totalDataBytes)}</td>
                </tr>
                <tr className="bg-[#0a120b]/50">
                  <td className="px-4 py-2.5 text-[#4a6b4f] flex items-center gap-2">
                    <span className="inline-block w-2 h-2 rounded-full bg-[#00ff88]" />Celestia cost
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <span className="text-[#00ff88] font-semibold">{fmtUsd(celestia.totalUsd)}</span>
                    <span className="text-[#4a6b4f] text-xs ml-2">({fmtTia(celestia.totalTia)})</span>
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-[#4a6b4f]">Eth calldata cost</td>
                  <td className="px-4 py-2.5 text-right">
                    <span className="text-[#d6ecd9]">{fmtUsd(calldata.totalUsd)}</span>
                    <span className="text-[#4a6b4f] text-xs ml-2">({fmtEth(calldata.totalEth)})</span>
                  </td>
                </tr>
                <tr className="bg-[#0a120b]/50">
                  <td className="px-4 py-2.5 text-[#4a6b4f]">EIP-4844 cost</td>
                  <td className="px-4 py-2.5 text-right">
                    <span className="text-[#d6ecd9]">{fmtUsd(eip4844.totalUsd)}</span>
                    <span className="text-[#4a6b4f] text-xs ml-2">({fmtEth(eip4844.totalEth)})</span>
                  </td>
                </tr>
                {savingsVsCalldata > 0 && (
                  <tr className="bg-[#00ff88]/5">
                    <td className="px-4 py-2.5 text-[#00ff88] font-medium">
                      <ArrowDown className="inline w-3.5 h-3.5 mr-1" />Savings vs calldata
                    </td>
                    <td className="px-4 py-2.5 text-right text-[#00ff88] font-semibold">{fmtUsd(savingsVsCalldata)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
