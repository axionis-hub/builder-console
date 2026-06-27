import { useState, useEffect, useRef, useCallback } from 'react';
import { CELENIUM_API, DEMO_MODE } from '../config.js';

// ─── Demo seed data ──────────────────────────────────────────────────────────

const BASE_HEIGHT = 2145892;

function makeBlocks(baseHeight, count = 10) {
  return Array.from({ length: count }, (_, i) => ({
    height: baseHeight - i,
    hash: `0x${Array.from({ length: 16 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('')}`,
    time: new Date(Date.now() - i * 12000).toISOString(),
    tx_count: Math.floor(Math.random() * 20) + 1,
    blobs_count: Math.floor(Math.random() * 10),
    blobs_size: Math.floor(Math.random() * 524288) + 65536,
    proposer: `celestiavaloper1${Math.random().toString(36).slice(2, 12)}`,
  }));
}

const DEMO_DATA = {
  head: {
    height: BASE_HEIGHT,
    hash: '0x8a7f3e2b1c9d4a5f6e7b8c9d0a1f2e3d4c5b6a7',
    time: new Date().toISOString(),
    proposer: 'celestiavaloper1abc123xyz456def789ghi012jkl',
    tx_count: 12,
    blobs_count: 8,
    blobs_size: 245760,
    fee: '0.042',
  },
  stats: {
    total_supply: '1000000000',
    staked: '620000000',
    staking_ratio: 0.62,
    inflation: 0.08,
    total_validators: 100,
    active_validators: 95,
    total_blobs_size: '1.2 TB',
    avg_block_time: 11.8,
    tps: 15.2,
    namespaces_count: 4521,
    total_tx: 8241993,
    total_blobs: 1023487,
  },
  blocks: makeBlocks(BASE_HEIGHT),
  validators: Array.from({ length: 10 }, (_, i) => ({
    address: i === 2 ? 'celestiavaloper1axionis9hub3validator' : `celestiavaloper1${Math.random().toString(36).slice(2, 12)}`,
    moniker: i === 2 ? 'AxionisHub' : ['Chorus One', 'Figment', 'Bware Labs', 'Allnodes', 'Luganodes', 'Polkachu', 'Stakely', 'Lavender.Five', 'NodeStake'][i] || `Validator ${i + 1}`,
    voting_power: Math.floor(Math.random() * 10000000) + 500000,
    commission: (Math.random() * 0.08 + 0.02).toFixed(3),
    uptime: (Math.random() * 2 + 98).toFixed(2),
    jailed: false,
    rank: i + 1,
  })),
};

// ─── Endpoint map ─────────────────────────────────────────────────────────────

const ENDPOINT_MAP = {
  head: '/head',
  stats: '/stats',
  blocks: '/block',
  validators: '/validators',
  summary: '/stats/summary/24h',
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * useCeleniumAPI
 * @param {string} network  - 'mocha' | 'arabica' | 'mainnet'
 * @param {string} endpoint - key from ENDPOINT_MAP, or raw path
 * @param {number} refreshInterval - ms between auto-refresh (default 15000)
 */
export function useCeleniumAPI(network = 'mainnet', endpoint = 'head', refreshInterval = 15000) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Track block height increment for demo
  const demoTickRef = useRef(0);
  const timerRef = useRef(null);
  const abortRef = useRef(null);

  const getDemoData = useCallback(() => {
    const tick = demoTickRef.current;
    const heightOffset = Math.floor((Date.now() - Date.now() % 1) / 12000) % 1000; // rolling

    if (endpoint === 'head') {
      return {
        ...DEMO_DATA.head,
        height: BASE_HEIGHT + tick,
        time: new Date().toISOString(),
      };
    }
    if (endpoint === 'stats') return DEMO_DATA.stats;
    if (endpoint === 'blocks') return makeBlocks(BASE_HEIGHT + tick);
    if (endpoint === 'validators') return DEMO_DATA.validators;
    if (endpoint === 'summary') return DEMO_DATA.stats;
    return null;
  }, [endpoint]);

  const fetchData = useCallback(async () => {
    if (DEMO_MODE) {
      setData(getDemoData());
      setLastUpdated(new Date());
      setLoading(false);
      return;
    }

    // Cancel previous in-flight request
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      setError(null);
      const base = CELENIUM_API[network] || CELENIUM_API.mocha;
      const path = ENDPOINT_MAP[endpoint] || endpoint;
      const url = `${base}${path}`;

      const res = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const json = await res.json();
      setData(json);
      setLastUpdated(new Date());
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Failed to fetch');
      }
    } finally {
      setLoading(false);
    }
  }, [network, endpoint, getDemoData]);

  // Auto-increment demo block height every 12s
  useEffect(() => {
    if (!DEMO_MODE) return;
    const interval = setInterval(() => {
      demoTickRef.current += 1;
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  // Fetch on mount + interval
  useEffect(() => {
    setLoading(true);
    fetchData();

    timerRef.current = setInterval(fetchData, refreshInterval);
    return () => {
      clearInterval(timerRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [fetchData, refreshInterval]);

  return { data, loading, error, lastUpdated, refresh: fetchData };
}

export default useCeleniumAPI;
