'use strict';
/**
 * Live price feed for Cost Calculator
 *
 * GET /api/prices — returns TIA/USD, ETH/USD, Celestia gas price, Eth gas price
 * Sources: CoinGecko (free, no key) + Celenium /v1/gas/price
 */

const { Router } = require('express');
const router = Router();

// In-memory cache
let cache = { data: null, ts: 0 };
const TTL = 120_000; // 2 min

async function fetchWithTimeout(url, ms = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function getPrices() {
  const now = Date.now();
  if (cache.data && now - cache.ts < TTL) return cache.data;

  // Fetch in parallel
  const [coingecko, celestiaGas, ethGas] = await Promise.allSettled([
    // TIA + ETH prices from CoinGecko
    fetchWithTimeout(
      'https://api.coingecko.com/api/v3/simple/price?ids=celestia,ethereum&vs_currencies=usd'
    ),
    // Celestia gas price from Celenium
    fetchWithTimeout('https://api-mainnet.celenium.io/v1/gas/price'),
    // Eth gas price from public RPC (rough estimate)
    fetchWithTimeout('https://api.etherscan.io/api?module=gastracker&action=gasoracle').catch(() => null),
  ]);

  const tiaPrice = coingecko.status === 'fulfilled' ? coingecko.value?.celestia?.usd : null;
  const ethPrice = coingecko.status === 'fulfilled' ? coingecko.value?.ethereum?.usd : null;

  // Celestia gas — Celenium returns either a number or object
  let celestiaGasPrice = null;
  if (celestiaGas.status === 'fulfilled') {
    const v = celestiaGas.value;
    if (typeof v === 'number') celestiaGasPrice = v;
    else if (v?.slow != null) celestiaGasPrice = v.median || v.slow || 0.002;
    else if (v?.gas_price != null) celestiaGasPrice = v.gas_price;
  }

  // Eth gas from Etherscan
  let ethGasGwei = null;
  if (ethGas.status === 'fulfilled' && ethGas.value?.result?.ProposeGasPrice) {
    ethGasGwei = parseFloat(ethGas.value.result.ProposeGasPrice);
  }

  const result = {
    tiaUsd: tiaPrice || 3.50,       // fallback
    ethUsd: ethPrice || 3800,        // fallback
    celestiaGasPrice: celestiaGasPrice || 0.002,  // utia per gas
    ethGasGwei: ethGasGwei || 30,    // gwei
    eip4844BlobGasGwei: 1,           // relatively stable
    live: !!(tiaPrice && ethPrice),
    timestamp: new Date().toISOString(),
  };

  cache = { data: result, ts: now };
  return result;
}

router.get('/', async (req, res) => {
  try {
    const prices = await getPrices();
    res.json(prices);
  } catch (err) {
    // Return stale cache or defaults
    if (cache.data) {
      return res.json({ ...cache.data, stale: true });
    }
    res.json({
      tiaUsd: 3.50,
      ethUsd: 3800,
      celestiaGasPrice: 0.002,
      ethGasGwei: 30,
      eip4844BlobGasGwei: 1,
      live: false,
      error: err.message,
      timestamp: new Date().toISOString(),
    });
  }
});

module.exports = router;
