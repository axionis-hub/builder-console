'use strict';
/**
 * Blob Submit API Route
 *
 * POST /api/blob/submit
 *   Demo mode  → simulated success after short delay
 *   Live mode  → forwards to Celestia node blob.Submit JSON-RPC
 */

const express = require('express');
const router = express.Router();

const DEMO_MODE = process.env.DEMO_MODE !== 'false'; // true by default

const NETWORKS = {
  mocha: {
    name: 'Mocha Testnet',
    rpc: 'https://rpc-mocha.pops.one',
    nodeRpc: 'http://localhost:26658', // local light node endpoint
    celeniumBase: 'https://mocha.celenium.io',
  },
  arabica: {
    name: 'Arabica Devnet',
    rpc: 'https://validator.celestia-arabica-11.com',
    nodeRpc: 'http://localhost:26658',
    celeniumBase: 'https://arabica.celenium.io',
  },
  mainnet: {
    name: 'Celestia Mainnet',
    rpc: 'https://rpc.lunaroasis.net',
    nodeRpc: 'http://localhost:26658',
    celeniumBase: 'https://celenium.io',
  },
};

function randomHex(byteLen) {
  return '0x' + require('crypto').randomBytes(byteLen).toString('hex');
}

function mockSubmitResponse(namespaceHex, data, network) {
  const net = NETWORKS[network] || NETWORKS.mocha;
  const height = 2_000_000 + Math.floor(Math.random() * 500_000);
  const txHash = randomHex(32);
  const commitment = randomHex(32);
  const gasUsed = 30_000 + Math.floor(Math.random() * 30_000);
  const byteLen = Buffer.byteLength(data, 'utf8');

  return {
    ok: true,
    demo: true,
    namespace: namespaceHex,
    height,
    commitment,
    size: byteLen,
    gasUsed,
    txHash,
    explorerUrl: `${net.celeniumBase}/tx/${txHash.slice(2)}`,
    network: net.name,
  };
}

/**
 * POST /api/blob/submit
 * Body: { namespace: string, data: string, network: string }
 */
router.post('/submit', async (req, res) => {
  const { namespace, data, network = 'mocha' } = req.body;

  if (!namespace || typeof namespace !== 'string') {
    return res.status(400).json({ error: 'namespace is required' });
  }
  if (!data || typeof data !== 'string') {
    return res.status(400).json({ error: 'data is required' });
  }
  if (data.length > 1_000_000) {
    return res.status(400).json({ error: 'data too large (max 1 MB)' });
  }

  const net = NETWORKS[network];
  if (!net) {
    return res.status(400).json({ error: `Unknown network: ${network}. Use mocha, arabica, or mainnet.` });
  }

  if (DEMO_MODE) {
    // Simulate ~1s of latency
    await new Promise((r) => setTimeout(r, 1000));
    return res.json(mockSubmitResponse(namespace, data, network));
  }

  // Live mode: forward to Celestia light node blob.Submit JSON-RPC
  // Requires AUTH_TOKEN env var for the node JWT
  const authToken = process.env.CELESTIA_AUTH_TOKEN || '';

  // Encode data to base64 for the JSON-RPC payload
  const dataBase64 = Buffer.from(data, 'utf8').toString('base64');

  // Celestia namespace as base64 (strip 0x prefix, convert hex → base64)
  const nsFull = namespace.startsWith('0x') ? namespace.slice(2) : namespace;
  const nsBase64 = Buffer.from(nsFull, 'hex').toString('base64');

  const payload = {
    id: 1,
    jsonrpc: '2.0',
    method: 'blob.Submit',
    params: [
      [
        {
          namespace: nsBase64,
          data: dataBase64,
          share_version: 0,
          commitment: '',
        },
      ],
      { gas_price: 0.002 },
    ],
  };

  try {
    const response = await fetch(`${net.nodeRpc}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(502).json({ error: `Node returned ${response.status}: ${text}` });
    }

    const json = await response.json();

    if (json.error) {
      return res.status(502).json({ error: json.error.message || 'JSON-RPC error' });
    }

    // json.result contains the block height
    const height = json.result;
    return res.json({
      ok: true,
      demo: false,
      namespace,
      height,
      size: Buffer.byteLength(data, 'utf8'),
      network: net.name,
      explorerUrl: height ? `${net.celeniumBase}/block/${height}` : null,
    });
  } catch (err) {
    if (err.name === 'TimeoutError') {
      return res.status(504).json({ error: 'Request to Celestia node timed out (30s)' });
    }
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
