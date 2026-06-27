'use strict';
/**
 * Namespace API Routes
 *
 * POST /api/namespace/encode  — encode a human-readable name to a 29-byte Celestia namespace
 * GET  /api/namespace/random  — generate a random namespace
 * POST /api/namespace/decode  — decode a hex namespace back to readable form
 */

const express = require('express');
const router = express.Router();

const VERSION_BYTE = 0x00;
const ID_LENGTH = 28;

/* ─── Helpers ─────────────────────────────────────────────────────────────── */

const DATA_LENGTH = 10; // CIP-19 v0: user data in last 10 bytes of the 28-byte ID

/** Encode a UTF-8 string to a 29-byte Celestia namespace (CIP-19 v0) */
function encodeNamespace(input) {
  const inputBuf = Buffer.from(input, 'utf8').slice(0, DATA_LENGTH);
  // Build 28-byte ID: first 18 bytes = zero, last 10 = user data
  const idBuf = Buffer.alloc(ID_LENGTH, 0);
  inputBuf.copy(idBuf, ID_LENGTH - DATA_LENGTH, 0, Math.min(inputBuf.length, DATA_LENGTH));

  const result = Buffer.alloc(29);
  result[0] = VERSION_BYTE;
  idBuf.copy(result, 1);

  return {
    hex: '0x' + result.toString('hex'),
    bytes: Array.from(result),
    version: VERSION_BYTE,
    id: input.slice(0, DATA_LENGTH),
  };
}

/** Decode a 29-byte hex namespace */
function decodeNamespace(hex) {
  const clean = hex.startsWith('0x') ? hex.slice(2) : hex;

  if (clean.length !== 58) {
    throw new Error(`Invalid namespace: expected 58 hex chars (29 bytes), got ${clean.length}`);
  }

  const buf = Buffer.from(clean, 'hex');
  const version = buf[0];
  const idBuf = buf.slice(1);

  // CIP-19 v0: user data is in last 10 bytes; strip leading zeros
  let start = 0;
  while (start < idBuf.length && idBuf[start] === 0) start++;
  let end = idBuf.length;
  while (end > start && idBuf[end - 1] === 0) end--;
  const id = idBuf.slice(start, end).toString('utf8');

  return { version, id, raw: '0x' + clean };
}

/** Generate a random 29-byte namespace */
function generateRandomNamespace() {
  const buf = Buffer.alloc(29);
  buf[0] = VERSION_BYTE;
  const idBytes = require('crypto').randomBytes(ID_LENGTH);
  idBytes.copy(buf, 1);

  return {
    hex: '0x' + buf.toString('hex'),
    bytes: Array.from(buf),
    version: VERSION_BYTE,
    id: null, // random — not a readable string
  };
}

/** Validate namespace input */
function validateInput(name) {
  if (!name || typeof name !== 'string') return 'Name is required';
  if (name.length === 0) return 'Name must not be empty';
  if (Buffer.from(name, 'utf8').length > DATA_LENGTH) return `Name must be ${DATA_LENGTH} bytes or fewer (CIP-19 v0)`;
  if (!/^[a-zA-Z0-9\-_]+$/.test(name)) return 'Name may only contain letters, numbers, hyphens, and underscores';
  return null;
}

/* ─── Routes ──────────────────────────────────────────────────────────────── */

/**
 * POST /api/namespace/encode
 * Body: { name: string }
 * Returns: encoded namespace object
 */
router.post('/encode', (req, res) => {
  const { name } = req.body;

  const validationError = validateInput(name);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  try {
    const result = encodeNamespace(name);
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/namespace/random
 * Returns: random 29-byte namespace
 */
router.get('/random', (req, res) => {
  try {
    const result = generateRandomNamespace();
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/namespace/decode
 * Body: { hex: string }
 * Returns: decoded namespace info
 */
router.post('/decode', (req, res) => {
  const { hex } = req.body;

  if (!hex || typeof hex !== 'string') {
    return res.status(400).json({ error: 'hex field is required' });
  }

  try {
    const result = decodeNamespace(hex);
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * GET /api/namespace/lookup?id=<hex>
 * Check if a namespace is in use on mainnet via Celenium API.
 * Returns: { occupied: boolean, blobCount, totalSize, lastHeight } or { occupied: false }
 */
router.get('/lookup', async (req, res) => {
  const { id, network } = req.query;
  if (!id) {
    return res.status(400).json({ error: 'id query parameter is required (hex namespace)' });
  }

  const celeniumHost = network === 'mocha'
    ? 'api-mocha.celenium.io'
    : 'api-mainnet.celenium.io';
  const networkLabel = network === 'mocha' ? 'Mocha' : 'Mainnet';

  try {
    const clean = id.replace(/^0x/, '');
    const namespaceId = clean.length === 58 ? clean.slice(2) : clean;

    const url = `https://${celeniumHost}/v1/namespace/${namespaceId}`;
    console.log(`[namespace/lookup] GET ${url}`);

    const resp = await fetch(url, {
      headers: { 'Accept': 'application/json', 'User-Agent': 'Axionis-Console/1.0' },
      signal: AbortSignal.timeout(8000),
    });

    if (resp.status === 404 || resp.status === 204 || resp.status === 400) {
      return res.json({ ok: true, occupied: false, message: `Free — no blobs on ${networkLabel}` });
    }

    if (!resp.ok) {
      return res.json({ ok: true, occupied: false, message: `Free — no blobs on ${networkLabel}` });
    }

    const data = await resp.json();
    const ns = Array.isArray(data) ? data[0] : data;

    if (!ns || (!ns.size && !ns.blobs_count && !ns.pfb_count)) {
      return res.json({ ok: true, occupied: false, message: `Free — no blobs on ${networkLabel}` });
    }

    const blobs = ns.blobs_count || ns.pfb_count || 0;
    const size = ns.size || 0;
    res.json({
      ok: true,
      occupied: true,
      blobCount: blobs,
      totalSize: size,
      lastHeight: ns.last_height || null,
      firstHeight: ns.first_height || null,
      message: `In use — ${blobs.toLocaleString()} blobs, ${(size / 1048576).toFixed(2)} MB`,
    });
  } catch (err) {
    console.error('[namespace/lookup] Error:', err.message);
    const isTimeout = err.name === 'TimeoutError' || err.name === 'AbortError';
    res.status(502).json({
      error: isTimeout
        ? `Celenium ${networkLabel} did not respond — try again`
        : `Network error: ${err.message}`,
    });
  }
});

module.exports = router;
