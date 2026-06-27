/**
 * Celestia Namespace Encoder
 *
 * Celestia namespaces are 29 bytes:
 *   - 1 byte: version (0x00 for user namespaces)
 *   - 28 bytes: namespace ID (padded or truncated to fit)
 *
 * Spec: https://docs.celestia.org/learn/namespaces
 */

/**
 * Encode a human-readable string into a 29-byte Celestia namespace (CIP-19 v0).
 * @param {string} input  Human-readable name, e.g. "my-rollup"
 * @returns {{ hex: string, bytes: Uint8Array, version: number }}
 */
export function encodeNamespace(input) {
  const VERSION = 0x00;
  const ID_LENGTH = 28;
  const DATA_LENGTH = 10; // CIP-19 v0: user data in last 10 bytes

  const encoder = new TextEncoder();
  const inputBytes = encoder.encode(input.slice(0, DATA_LENGTH));

  // Build 28-byte namespace ID: first 18 bytes = zero, last 10 = user data
  const idBytes = new Uint8Array(ID_LENGTH); // all zeros by default
  idBytes.set(inputBytes.slice(0, DATA_LENGTH), ID_LENGTH - DATA_LENGTH); // place at end (offset 18)

  const bytes = new Uint8Array(29);
  bytes[0] = VERSION;
  bytes.set(idBytes, 1);

  const hex = '0x' + Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');

  return { hex, bytes, version: VERSION };
}

/**
 * Decode a hex-encoded 29-byte Celestia namespace.
 * @param {string} hex  29-byte namespace in hex (with or without 0x prefix)
 * @returns {{ version: number, id: string, raw: string }}
 */
export function decodeNamespace(hex) {
  const clean = hex.startsWith('0x') ? hex.slice(2) : hex;

  if (clean.length !== 58) {
    throw new Error(`Invalid namespace length: expected 58 hex chars (29 bytes), got ${clean.length}`);
  }

  const bytes = new Uint8Array(clean.match(/.{2}/g).map(b => parseInt(b, 16)));
  const version = bytes[0];
  const idBytes = bytes.slice(1);

  // CIP-19 v0: user data is in the last 10 bytes
  const dataBytes = idBytes.slice(18); // last 10 bytes

  // Try to decode as UTF-8 text
  let id;
  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    const stripped = dataBytes.filter(b => b !== 0);
    if (stripped.length === 0) {
      id = '(empty)';
    } else {
      id = decoder.decode(new Uint8Array(stripped));
      // Check if result is printable
      if (!/^[\x20-\x7E]+$/.test(id)) throw new Error('not printable');
    }
  } catch {
    // Not valid UTF-8 or not printable — show as hex
    id = '0x' + Array.from(dataBytes).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  return { version, id, raw: '0x' + clean };
}

/**
 * Generate a cryptographically random 29-byte Celestia namespace.
 * @returns {{ hex: string, bytes: Uint8Array, version: number }}
 */
export function generateRandomNamespace() {
  const VERSION = 0x00;
  const bytes = new Uint8Array(29);
  bytes[0] = VERSION;

  // Fill the 28-byte ID with random bytes
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes.subarray(1));
  } else {
    // Fallback for Node.js environments without Web Crypto
    for (let i = 1; i < 29; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  const hex = '0x' + Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');

  return { hex, bytes, version: VERSION };
}

/**
 * Validate namespace input string.
 * @param {string} input
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateNamespaceInput(input) {
  if (!input || input.length === 0) {
    return { valid: false, error: 'Namespace name is required' };
  }
  if (new TextEncoder().encode(input).length > 10) {
    return { valid: false, error: 'Namespace name must be 10 bytes or fewer (CIP-19 v0)' };
  }
  if (!/^[a-zA-Z0-9\-_]+$/.test(input)) {
    return { valid: false, error: 'Only letters, numbers, hyphens, and underscores allowed' };
  }
  return { valid: true };
}
