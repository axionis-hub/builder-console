'use strict';
/**
 * Rollups Ecosystem Routes
 *
 * Proxies Celenium API namespace/block/head data to build
 * a rollups overview without needing the /v1/rollup endpoint
 * (which returns 403 on free tier).
 *
 * Endpoints:
 *   GET /api/rollups/namespaces  — top namespaces by size
 *   GET /api/rollups/head        — chain head info
 *   GET /api/rollups/blocks/top  — latest block info
 *   GET /api/rollups/stats       — aggregated stats from /v1/head
 *
 * Query params:
 *   ?network=mainnet|mocha|arabica  (default: mainnet)
 */

const { Router } = require('express');

const router = Router();

// ── API base URLs ───────────────────────────────────────────────────────────

const API_BASES = {
  mainnet: 'https://api-mainnet.celenium.io/v1',
  mocha: 'https://api-mocha.celenium.io/v1',
  arabica: 'https://api-arabica.celenium.io/v1',
};

// ── In-memory cache ─────────────────────────────────────────────────────────

const CACHE_TTL_MS = 60_000; // 60 seconds
const cache = {}; // key → { data, timestamp }

function cacheGet(key) {
  const entry = cache[key];
  if (!entry) return null;
  if (Date.now() - entry.timestamp < CACHE_TTL_MS) {
    return { data: entry.data, fresh: true };
  }
  // Stale but still available as fallback
  return { data: entry.data, fresh: false };
}

function cacheSet(key, data) {
  cache[key] = { data, timestamp: Date.now() };
}

// ── Celenium fetch helper ───────────────────────────────────────────────────

async function celeniumFetch(path, network) {
  const base = API_BASES[network] || API_BASES.mainnet;
  const url = `${base}${path}`;
  const cacheKey = `${network}:${path}`;

  // Check fresh cache
  const cached = cacheGet(cacheKey);
  if (cached && cached.fresh) {
    return cached.data;
  }

  const headers = { Accept: 'application/json' };
  const apiKey = process.env.CELENIUM_API_KEY;
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }

  try {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(10_000) });
    if (!res.ok) {
      throw new Error(`Celenium ${res.status}: ${res.statusText}`);
    }
    const data = await res.json();
    cacheSet(cacheKey, data);
    return data;
  } catch (err) {
    // Return stale cache on error
    if (cached) {
      console.warn(`[rollups] fetch failed for ${url}, returning stale cache: ${err.message}`);
      return cached.data;
    }
    throw err;
  }
}

// ── Helper: resolve network from query ──────────────────────────────────────

function resolveNetwork(req) {
  const net = (req.query.network || 'mainnet').toLowerCase();
  if (API_BASES[net]) return net;
  return 'mainnet';
}

// ── Routes ──────────────────────────────────────────────────────────────────

// Top namespaces by size
router.get('/namespaces', async (req, res) => {
  try {
    const network = resolveNetwork(req);
    const data = await celeniumFetch('/namespace?limit=50&sort=desc&sort_by=size', network);
    res.json(data);
  } catch (err) {
    console.error('[rollups/namespaces]', err.message);
    res.status(503).json({ error: 'Upstream unavailable', detail: err.message });
  }
});

// Chain head
router.get('/head', async (req, res) => {
  try {
    const network = resolveNetwork(req);
    const data = await celeniumFetch('/head', network);
    res.json(data);
  } catch (err) {
    console.error('[rollups/head]', err.message);
    res.status(503).json({ error: 'Upstream unavailable', detail: err.message });
  }
});

// Latest block (top by height)
router.get('/blocks/top', async (req, res) => {
  try {
    const network = resolveNetwork(req);
    const data = await celeniumFetch('/block?limit=1&sort=desc&sort_by=height', network);
    res.json(data);
  } catch (err) {
    console.error('[rollups/blocks/top]', err.message);
    res.status(503).json({ error: 'Upstream unavailable', detail: err.message });
  }
});

// Aggregated stats from /v1/head
router.get('/stats', async (req, res) => {
  try {
    const network = resolveNetwork(req);
    const head = await celeniumFetch('/head', network);
    res.json({
      totalNamespaces: head.total_namespaces ?? head.totalNamespaces ?? null,
      totalBlobsSize: head.total_blobs_size ?? head.totalBlobsSize ?? null,
      latestBlock: head.last_height ?? head.height ?? head.lastHeight ?? null,
      network,
      synced: head.synced ?? null,
      totalTx: head.total_tx ?? head.totalTx ?? null,
      chainId: head.chain_id ?? head.chainId ?? null,
    });
  } catch (err) {
    console.error('[rollups/stats]', err.message);
    res.status(503).json({ error: 'Upstream unavailable', detail: err.message });
  }
});

module.exports = router;
