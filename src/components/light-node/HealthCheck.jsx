import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, ChevronDown, ChevronUp, Wifi, WifiOff, Activity } from 'lucide-react';
import CopyBlock from '../CopyBlock.jsx';
import StatusBadge from '../StatusBadge.jsx';
import { NETWORKS } from '../../data/networks.js';

// Toggle this to attempt real RPC calls instead of simulation.
const DEMO_MODE = true;

const DEMO_START_BLOCK = 2_145_892;
const DEMO_START_PEERS = 11;

/** Generates a random hex node ID string (64 chars = 32 bytes). */
function randomNodeId() {
  return Array.from({ length: 64 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
}

/** Picks a random integer in [min, max]. */
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * HealthCheck — node health monitoring widget.
 *
 * Props:
 *   networkKey  {string}   Selected network key (e.g. 'mocha')
 *   onClose     {() => void}  Optional close handler
 */
export default function HealthCheck({ networkKey, onClose }) {
  const network = NETWORKS[networkKey] ?? NETWORKS.mocha;

  // --- Demo state ---
  const [syncProgress, setSyncProgress] = useState(0);
  const [blockHeight, setBlockHeight] = useState(DEMO_START_BLOCK);
  const [peers, setPeers] = useState(DEMO_START_PEERS);
  const [nodeId] = useState(randomNodeId);
  const [status, setStatus] = useState('online'); // 'online' | 'syncing' | 'offline'
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [showRaw, setShowRaw] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Real RPC state (used when DEMO_MODE=false)
  const [realData, setRealData] = useState(null);
  const [rpcError, setRpcError] = useState(null);

  const syncInterval = useRef(null);
  const blockInterval = useRef(null);
  const refreshInterval = useRef(null);

  // --- Demo simulation ---
  useEffect(() => {
    if (!DEMO_MODE) return;

    // Animate sync progress 0 → 100% over 10s
    let progress = 0;
    syncInterval.current = setInterval(() => {
      progress = Math.min(100, progress + 1);
      setSyncProgress(progress);
      if (progress >= 100) {
        clearInterval(syncInterval.current);
        setStatus('online');
      } else {
        setStatus('syncing');
      }
    }, 100);

    // Increment block height every 3s
    blockInterval.current = setInterval(() => {
      setBlockHeight((h) => h + 1);
      setPeers(randInt(8, 15));
    }, 3000);

    return () => {
      clearInterval(syncInterval.current);
      clearInterval(blockInterval.current);
    };
  }, []);

  // --- Real RPC fetch ---
  const fetchRealData = useCallback(async () => {
    if (DEMO_MODE) return;
    setIsRefreshing(true);
    setRpcError(null);
    try {
      const [statusRes, netRes] = await Promise.all([
        fetch(`${network.rpcEndpoint}/status`, { signal: AbortSignal.timeout(5000) }),
        fetch(`${network.rpcEndpoint}/net_info`, { signal: AbortSignal.timeout(5000) }),
      ]);

      if (!statusRes.ok || !netRes.ok) throw new Error('Non-200 response');

      const [statusData, netData] = await Promise.all([
        statusRes.json(),
        netRes.json(),
      ]);

      setRealData({ status: statusData, net: netData });
      setLastUpdated(new Date());
      setStatus('online');
    } catch (err) {
      setRpcError(err.message ?? 'Node not reachable');
      setStatus('offline');
    } finally {
      setIsRefreshing(false);
    }
  }, [network.rpcEndpoint]);

  // Initial fetch + auto-refresh for real mode
  useEffect(() => {
    if (DEMO_MODE) return;
    fetchRealData();
  }, [fetchRealData]);

  useEffect(() => {
    if (DEMO_MODE) return;
    if (!autoRefresh) {
      clearInterval(refreshInterval.current);
      return;
    }
    refreshInterval.current = setInterval(fetchRealData, 5000);
    return () => clearInterval(refreshInterval.current);
  }, [autoRefresh, fetchRealData]);

  // Auto-refresh for demo: just bump timestamps
  useEffect(() => {
    if (!DEMO_MODE || !autoRefresh) return;
    const t = setInterval(() => setLastUpdated(new Date()), 5000);
    return () => clearInterval(t);
  }, [autoRefresh]);

  // --- Manual refresh ---
  const handleRefresh = () => {
    if (DEMO_MODE) {
      setIsRefreshing(true);
      setLastUpdated(new Date());
      setTimeout(() => setIsRefreshing(false), 600);
    } else {
      fetchRealData();
    }
  };

  // --- Derived display values ---
  const displayStatus = DEMO_MODE ? status : (rpcError ? 'offline' : 'online');

  const displayBlock = DEMO_MODE
    ? blockHeight.toLocaleString()
    : (realData?.status?.result?.sync_info?.latest_block_height ?? '—');

  const displayPeers = DEMO_MODE
    ? peers
    : (realData?.net?.result?.n_peers ?? '—');

  const displayNodeId = DEMO_MODE
    ? nodeId
    : (realData?.status?.result?.node_info?.id ?? nodeId);

  const rawJson = DEMO_MODE
    ? JSON.stringify(
        {
          demo_mode: true,
          node_id: nodeId,
          network: network.chainId,
          block_height: blockHeight,
          sync_progress: `${syncProgress}%`,
          peers,
          da_sampling: 'active',
          availability: '100%',
        },
        null,
        2
      )
    : JSON.stringify(realData ?? { error: rpcError }, null, 2);

  const isHealthy = displayStatus === 'online';

  return (
    <div
      className={[
        'rounded-2xl border bg-[#050a07] overflow-hidden transition-all duration-300',
        isHealthy
          ? 'border-emerald-500/30 shadow-[0_0_24px_rgba(52,211,153,0.08)]'
          : 'border-[#183024]',
      ].join(' ')}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#183024] bg-[#000000]">
        <div className="flex items-center gap-3">
          <div className={`flex items-center justify-center w-8 h-8 rounded-lg
            ${isHealthy ? 'bg-emerald-500/15' : 'bg-[#0a1510]'}`}>
            {isHealthy
              ? <Activity size={16} className="text-emerald-400" />
              : <WifiOff size={16} className="text-[#6b7280]" />
            }
          </div>
          <div>
            <p className="text-sm font-semibold text-[#d6ecd9]">Node Health Monitor</p>
            <p className="text-xs text-[#4a5d54]">{network.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {DEMO_MODE && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold
              bg-amber-500/15 text-amber-400 border border-amber-500/30">
              DEMO
            </span>
          )}
          <StatusBadge status={displayStatus} />

          {/* Auto-refresh toggle */}
          <button
            onClick={() => setAutoRefresh((v) => !v)}
            title={autoRefresh ? 'Auto-refresh on (click to pause)' : 'Auto-refresh off (click to enable)'}
            className={[
              'flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all duration-150',
              autoRefresh
                ? 'bg-[#00ff88]/15 text-[#00ff88] border-[#00ff88]/30'
                : 'bg-transparent text-[#6b7280] border-[#183024] hover:border-[#183024]',
            ].join(' ')}
          >
            <Wifi size={11} />
            {autoRefresh ? 'Live' : 'Paused'}
          </button>

          {/* Manual refresh */}
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center justify-center w-8 h-8 rounded-lg border border-[#183024]
              hover:border-[#183024] hover:bg-[#050a07] transition-all duration-150 disabled:opacity-40"
            title="Refresh now"
          >
            <RefreshCw
              size={14}
              className={`text-[#6b8279] ${isRefreshing ? 'animate-spin' : ''}`}
            />
          </button>

          {/* Close */}
          {onClose && (
            <button
              onClick={onClose}
              className="flex items-center justify-center w-8 h-8 rounded-lg border border-[#183024]
                hover:border-[#183024] hover:bg-[#050a07] transition-all duration-150 text-[#6b7280]
                hover:text-[#d6ecd9] text-lg leading-none"
              title="Close"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Stats grid */}
      <div className="p-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Sync progress */}
        <div className="col-span-full">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-[#6b8279]">Sync progress</span>
            <span className="text-xs font-mono text-[#d6ecd9]">
              {DEMO_MODE ? `${syncProgress}%` : (displayStatus === 'online' ? '100%' : '—')}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#0a1510] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#00ff88] to-emerald-400 transition-all duration-300"
              style={{ width: DEMO_MODE ? `${syncProgress}%` : (displayStatus === 'online' ? '100%' : '0%') }}
            />
          </div>
        </div>

        <StatCard label="Block height" value={displayBlock} mono accent />
        <StatCard label="Peers connected" value={String(displayPeers)} />
        <StatCard label="Network" value={network.chainId} mono />

        {/* Node ID */}
        <div className="col-span-full sm:col-span-2 lg:col-span-2 rounded-xl border border-[#183024] bg-[#000000] px-4 py-3">
          <p className="text-[10px] font-medium text-[#4a5d54] uppercase tracking-wider mb-1.5">Node ID</p>
          <code className="text-xs font-mono text-[#d6ecd9] break-all leading-relaxed">{displayNodeId}</code>
        </div>

        {/* DA sampling */}
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3">
          <p className="text-[10px] font-medium text-emerald-400/70 uppercase tracking-wider mb-1.5">DA Sampling</p>
          <p className="text-sm font-semibold text-emerald-400">
            {isHealthy ? 'Active' : 'Waiting...'}
          </p>
          <p className="text-xs text-emerald-400/60 mt-0.5">
            {isHealthy ? '100% availability confirmed' : 'Node must be online'}
          </p>
        </div>
      </div>

      {/* Last updated */}
      <div className="px-5 pb-2 text-xs text-[#4a5d54]">
        Last updated: {lastUpdated.toLocaleTimeString()}
        {!DEMO_MODE && rpcError && (
          <span className="ml-3 text-red-400">{rpcError}</span>
        )}
      </div>

      {/* Raw response toggle */}
      <div className="border-t border-[#183024]">
        <button
          type="button"
          onClick={() => setShowRaw((v) => !v)}
          className="w-full flex items-center justify-between px-5 py-3 text-xs font-medium
            text-[#6b8279] hover:text-[#d6ecd9] hover:bg-[#050a07] transition-all duration-100"
        >
          <span>Raw response</span>
          {showRaw
            ? <ChevronUp size={14} className="text-[#6b7280]" />
            : <ChevronDown size={14} className="text-[#6b7280]" />
          }
        </button>

        {showRaw && (
          <div className="px-5 pb-5">
            <CopyBlock code={rawJson} language="json" label="node-status.json" />
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, mono = false, accent = false }) {
  return (
    <div className="rounded-xl border border-[#183024] bg-[#000000] px-4 py-3">
      <p className="text-[10px] font-medium text-[#4a5d54] uppercase tracking-wider mb-1.5">{label}</p>
      <p className={`text-lg font-semibold ${accent ? 'text-[#00ff88]' : 'text-[#d6ecd9]'} ${mono ? 'font-mono' : ''}`}>
        {value}
      </p>
    </div>
  );
}
