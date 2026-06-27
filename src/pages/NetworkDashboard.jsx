import { useState, useEffect } from 'react';
import { RefreshCw, Activity, AlertCircle } from 'lucide-react';
import NetworkSelector from '../components/dashboard/NetworkSelector.jsx';
import NetworkStats from '../components/dashboard/NetworkStats.jsx';
import BlockFeed from '../components/dashboard/BlockFeed.jsx';
import ValidatorInfo from '../components/dashboard/ValidatorInfo.jsx';
import useCeleniumAPI from '../hooks/useCeleniumAPI.js';

// ─── "X seconds ago" indicator ───────────────────────────────────────────────

function LastUpdatedLabel({ lastUpdated }) {
  const [label, setLabel] = useState('');

  useEffect(() => {
    function update() {
      if (!lastUpdated) {
        setLabel('never');
        return;
      }
      const diff = Math.round((Date.now() - lastUpdated.getTime()) / 1000);
      if (diff < 5) setLabel('just now');
      else if (diff < 60) setLabel(`${diff}s ago`);
      else setLabel(`${Math.floor(diff / 60)}m ago`);
    }
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [lastUpdated]);

  return (
    <span className="text-xs text-[#6b8279]">
      Last updated: <span className="text-[#d6ecd9]">{label}</span>
    </span>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function NetworkDashboard() {
  const [network, setNetwork] = useState('mocha');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const refreshInterval = autoRefresh ? 15000 : 0;

  const head = useCeleniumAPI(network, 'head', refreshInterval);
  const stats = useCeleniumAPI(network, 'stats', refreshInterval);
  const blocks = useCeleniumAPI(network, 'blocks', refreshInterval);
  const validators = useCeleniumAPI(network, 'validators', refreshInterval);

  const isLoading = head.loading || stats.loading;
  const error = head.error || stats.error;

  function handleRefreshAll() {
    head.refresh();
    stats.refresh();
    blocks.refresh();
    validators.refresh();
  }

  function handleNetworkChange(newNetwork) {
    setNetwork(newNetwork);
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#d6ecd9]">
      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-30 bg-[#000000]/80 backdrop-blur border-b border-[#183024]">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center gap-3">
          {/* Title + status dot */}
          <div className="flex items-center gap-2 mr-auto">
            <Activity size={18} className="text-[#00ff88] flex-shrink-0" />
            <h1 className="text-base font-semibold text-white">Network Dashboard</h1>
            {!isLoading && !error && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </div>

          {/* Network selector */}
          <NetworkSelector network={network} onChange={handleNetworkChange} />

          {/* Auto-refresh toggle */}
          <button
            onClick={() => setAutoRefresh((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
              autoRefresh
                ? 'bg-[#00ff88]/10 border-[#00ff88]/40 text-[#00ff88] hover:bg-[#00ff88]/20'
                : 'bg-[#050a07] border-[#183024] text-[#6b8279] hover:border-[#4a5d54]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                autoRefresh ? 'bg-[#00ff88] animate-pulse' : 'bg-[#183024]'
              }`}
            />
            {autoRefresh ? 'Live' : 'Paused'}
          </button>

          {/* Manual refresh */}
          <button
            onClick={handleRefreshAll}
            disabled={isLoading}
            className="p-2 rounded-lg bg-[#050a07] border border-[#183024] hover:border-[#4a5d54] transition-colors text-[#6b8279] hover:text-[#d6ecd9] disabled:opacity-40"
            title="Refresh now"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          </button>

          {/* Last updated */}
          <LastUpdatedLabel lastUpdated={head.lastUpdated} />
        </div>
      </div>

      {/* ── Content ──────────────────────────────────────────────────────── */}
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Error banner */}
        {error && (
          <div className="flex items-start gap-3 p-4 bg-red-900/20 border border-red-700/40 rounded-xl text-sm text-red-300">
            <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Failed to fetch live data</p>
              <p className="text-xs text-red-400 mt-0.5">{error}</p>
              <p className="text-xs text-red-400/60 mt-1">
                Running in demo mode. Real-time data will resume when the API is reachable.
              </p>
            </div>
          </div>
        )}

        {/* Key metric cards */}
        <section>
          <h2 className="text-xs font-semibold text-[#4a5d54] uppercase tracking-wider mb-3">
            Network Metrics
          </h2>
          <NetworkStats
            headData={head.data}
            statsData={stats.data}
            loading={isLoading}
          />
        </section>

        {/* Block feed + validator sidebar */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Block feed — 2/3 width on desktop */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold text-[#4a5d54] uppercase tracking-wider mb-3">
              Recent Blocks
            </h2>
            <BlockFeed
              blocks={blocks.data || []}
              network={network}
              loading={blocks.loading}
            />
          </div>

          {/* Validator info — 1/3 width on desktop */}
          <div>
            <h2 className="text-xs font-semibold text-[#4a5d54] uppercase tracking-wider mb-3">
              Validator Overview
            </h2>
            <ValidatorInfo
              statsData={stats.data}
              validatorsData={validators.data}
              loading={stats.loading}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
