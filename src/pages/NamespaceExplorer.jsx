import React, { useState, useCallback, useEffect } from 'react'
import { Copy, Check, Shuffle, Search, ExternalLink, Loader2 } from 'lucide-react'
import Card from '../components/Card.jsx'
import Button from '../components/Button.jsx'
import { API_URL } from '../config.js'
import {
  encodeNamespace,
  decodeNamespace,
  generateRandomNamespace,
  validateNamespaceInput,
} from '../utils/namespaceEncoder.js'

// ─── Small helpers ────────────────────────────────────────────────────────────

function truncateHex(hex, chars = 20) {
  if (hex.length <= chars + 5) return hex
  return hex.slice(0, chars) + '...'
}

function useCopy(timeout = 2000) {
  const [copied, setCopied] = useState(false)
  const copy = useCallback((text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), timeout)
    })
  }, [timeout])
  return { copied, copy }
}

// ─── Inline copy button ───────────────────────────────────────────────────────

function InlineCopy({ text, className = '' }) {
  const { copied, copy } = useCopy()
  return (
    <button
      onClick={() => copy(text)}
      className={[
        'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium transition-all duration-150',
        'border border-[#183024] bg-[#050a07] text-[#4a5d54]',
        'hover:border-[#00ff88]/40 hover:text-[#00ff88] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#00ff88]',
        className,
      ].join(' ')}
      title="Copy to clipboard"
    >
      {copied ? <Check size={11} className="text-[#00ff88]" /> : <Copy size={11} />}
    </button>
  )
}

// ─── CIP-19 Byte Visualization ──────────────────────────────────────────────

function ByteVisualization({ bytes }) {
  // bytes is a Uint8Array of 29 bytes total
  // Byte 0: VERSION (purple)
  // Bytes 1-18: ZERO PADDING (gray)
  // Bytes 19-28: USER DATA (green)

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-medium uppercase tracking-widest text-[#4a5d54]">
          CIP-19 Byte Layout (29 bytes)
        </span>
      </div>

      <div className="flex flex-wrap gap-[3px]">
        {Array.from({ length: 29 }, (_, i) => {
          let bg, title, textColor
          if (i === 0) {
            bg = 'bg-purple-500/60 border-purple-400/40'
            textColor = 'text-purple-200'
            title = `Byte 0: VERSION 0x${bytes[i].toString(16).padStart(2, '0')}`
          } else if (i <= 18) {
            bg = 'bg-[#183024]/60 border-[#183024]'
            textColor = 'text-[#2a4a35]'
            title = `Byte ${i}: ZERO PADDING 0x${bytes[i].toString(16).padStart(2, '0')}`
          } else {
            const isNonZero = bytes[i] !== 0
            bg = isNonZero
              ? 'bg-[#00ff88]/30 border-[#00ff88]/40'
              : 'bg-[#183024]/40 border-[#183024]'
            textColor = isNonZero ? 'text-[#00ff88]' : 'text-[#2a4a35]'
            title = `Byte ${i}: USER DATA 0x${bytes[i].toString(16).padStart(2, '0')}`
          }

          return (
            <span
              key={i}
              title={title}
              className={[
                'inline-flex items-center justify-center w-7 h-6 rounded text-[9px] font-mono border transition-colors duration-150',
                bg, textColor,
              ].join(' ')}
            >
              {bytes[i].toString(16).padStart(2, '0')}
            </span>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-[10px]">
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded bg-purple-500/60 border border-purple-400/40" />
          <span className="text-[#6b8279]">Version byte</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded bg-[#183024]/60 border border-[#183024]" />
          <span className="text-[#6b8279]">Zero padding (18 bytes)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded bg-[#00ff88]/30 border border-[#00ff88]/40" />
          <span className="text-[#6b8279]">User data (10 bytes max)</span>
        </div>
      </div>
    </div>
  )
}

// ─── CIP-19 Validator ───────────────────────────────────────────────────────

function CIP19Validation({ bytes }) {
  // Check CIP-19 rules
  const version = bytes[0]
  const idBytes = bytes.slice(1)

  // Check if version is 0xFF (parity share namespace)
  if (version === 0xFF) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-red-500/30 bg-red-500/5">
        <span className="text-red-400 text-sm">x</span>
        <span className="text-xs text-red-400">Reserved: Parity share namespace (version 0xFF)</span>
      </div>
    )
  }

  // Check if in reserved range: all ID bytes < 0x100 (first 256 namespaces)
  // Reserved if first 27 bytes are zero and last byte is < 0x100 (i.e. all zeros except possibly last byte)
  const first27AllZero = idBytes.slice(0, 27).every(b => b === 0)
  if (first27AllZero && version === 0x00) {
    // Check if last byte makes it reserved (namespace ID 0-255 are reserved for protocol)
    const lastByte = idBytes[27]
    // Actually: reserved namespaces are where the entire 28-byte ID is in range 0x00..00 to 0x00..FF
    // That means first 27 bytes are 0 and the 28th byte can be anything -- that's 256 reserved
    // But user-generated namespaces with data in last 10 bytes will have non-zero bytes in position 18+
    // So check if bytes 18-26 (0-indexed within idBytes) are all zero
    const userDataArea = idBytes.slice(18, 27) // bytes 18-26
    if (userDataArea.every(b => b === 0) && lastByte <= 0xFF) {
      // All user data area is zero except possibly the very last byte
      // This could be reserved if the whole ID is just 0x00...00 through 0x00..FF
      if (userDataArea.every(b => b === 0)) {
        return (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-amber-500/30 bg-amber-500/5">
            <span className="text-amber-400 text-sm">!</span>
            <span className="text-xs text-amber-400">
              Warning: Namespace ID {lastByte === 0 ? '0x00' : '0x' + lastByte.toString(16).padStart(2, '0')} is in the reserved range (0-255 reserved for protocol use)
            </span>
          </div>
        )
      }
    }
  }

  // Check version byte is v0
  if (version !== 0x00) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-amber-500/30 bg-amber-500/5">
        <span className="text-amber-400 text-sm">!</span>
        <span className="text-xs text-amber-400">Non-standard version byte: 0x{version.toString(16).padStart(2, '0')}</span>
      </div>
    )
  }

  // Check first 18 bytes of ID are zero (CIP-19 v0 requirement)
  const paddingValid = idBytes.slice(0, 18).every(b => b === 0)
  if (!paddingValid) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-red-500/30 bg-red-500/5">
        <span className="text-red-400 text-sm">x</span>
        <span className="text-xs text-red-400">Invalid: First 18 ID bytes must be zero for CIP-19 v0</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#00ff88]/30 bg-[#00ff88]/5">
      <Check size={14} className="text-[#00ff88]" />
      <span className="text-xs text-[#00ff88]">Valid CIP-19 v0 namespace</span>
    </div>
  )
}

// ─── Collision/Squatting checker ─────────────────────────────────────────────

function NamespaceAvailability({ namespaceHex }) {
  const [status, setStatus] = useState(null) // null | 'loading' | { occupied, ... }
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!namespaceHex) return
    setStatus('loading')
    setError(null)

    fetch(`${API_URL}/api/namespace/lookup?id=${encodeURIComponent(namespaceHex)}`)
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setError(data.error)
          setStatus(null)
        } else {
          setStatus(data)
        }
      })
      .catch(err => {
        setError(err.message)
        setStatus(null)
      })
  }, [namespaceHex])

  if (!namespaceHex) return null

  if (status === 'loading') {
    return (
      <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-[#183024] bg-[#050a07]">
        <Loader2 size={14} className="animate-spin text-[#4a5d54]" />
        <span className="text-xs text-[#4a5d54]">Checking mainnet availability...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-red-500/30 bg-red-500/5">
        <span className="inline-block w-2 h-2 rounded-full bg-red-400" />
        <span className="text-xs text-red-400">{error}</span>
      </div>
    )
  }

  if (!status) return null

  if (status.occupied) {
    return (
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 space-y-2">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="text-xs font-medium text-amber-400">Occupied on Mainnet</span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <p className="text-[#4a5d54] text-[10px] uppercase">Blobs</p>
            <p className="font-mono text-[#d6ecd9]">{(status.blobCount || 0).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-[#4a5d54] text-[10px] uppercase">Total Size</p>
            <p className="font-mono text-[#d6ecd9]">{((status.totalSize || 0) / 1048576).toFixed(2)} MB</p>
          </div>
          <div>
            <p className="text-[#4a5d54] text-[10px] uppercase">Last Height</p>
            <p className="font-mono text-[#d6ecd9]">{status.lastHeight ? '#' + status.lastHeight.toLocaleString() : '--'}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-[#00ff88]/20 bg-[#00ff88]/5">
      <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#00ff88]" />
      <span className="text-xs text-[#00ff88]">Available -- no blobs found on mainnet</span>
    </div>
  )
}

// ─── Left panel: Namespace Encoder ───────────────────────────────────────────

function NamespaceEncoder() {
  const [input, setInput] = useState('my-rollup')
  const [encoded, setEncoded] = useState(() => encodeNamespace('my-rollup'))
  const [validation, setValidation] = useState({ valid: true })
  const { copied, copy } = useCopy()

  const handleInput = (value) => {
    setInput(value)
    const result = validateNamespaceInput(value)
    setValidation(result)
    if (result.valid) {
      setEncoded(encodeNamespace(value))
    }
  }

  const handleRandom = () => {
    const rand = generateRandomNamespace()
    setInput('')
    setValidation({ valid: true })
    setEncoded(rand)
  }

  const encoder = new TextEncoder()
  const usedBytes = input ? Math.min(encoder.encode(input).length, 10) : 0

  const versionHex = '0x' + encoded.bytes[0].toString(16).padStart(2, '0')

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div>
        <h2 className="text-base font-semibold text-[#d6ecd9] mb-0.5">Namespace Encoder</h2>
        <p className="text-xs text-[#4a5d54]">Convert a human-readable name to a 29-byte Celestia namespace (CIP-19 v0)</p>
      </div>

      {/* Input */}
      <div>
        <label className="block text-xs font-medium text-[#6b8f78] mb-1.5 uppercase tracking-wider">
          Namespace name (max 10 bytes)
        </label>
        <input
          type="text"
          value={input}
          onChange={(e) => handleInput(e.target.value)}
          placeholder="e.g. my-rollup"
          maxLength={10}
          className={[
            'w-full bg-[#000000] border rounded-lg px-4 py-3 text-[#d6ecd9] text-sm font-mono',
            'placeholder:text-[#2d4035] transition-all duration-150 outline-none',
            validation.valid || !input
              ? 'border-[#183024] focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]'
              : 'border-red-500/60 focus:border-red-500 focus:ring-1 focus:ring-red-500/50',
          ].join(' ')}
        />
        {!validation.valid && input && (
          <p className="mt-1.5 text-xs text-red-400">{validation.error}</p>
        )}
        {validation.valid && input && (
          <p className="mt-1.5 text-xs text-[#4a5d54]">{usedBytes}/10 bytes used</p>
        )}
      </div>

      {/* Live preview */}
      <div className={[
        'rounded-xl border bg-[#050a07] p-4 space-y-4 transition-opacity duration-150',
        (!validation.valid && input) ? 'opacity-40 pointer-events-none' : '',
      ].join(' ')}>

        {/* Full hex */}
        <div>
          <span className="text-[10px] font-medium uppercase tracking-widest text-[#4a5d54] block mb-1">
            Namespace hex (29 bytes)
          </span>
          <div className="flex items-center gap-2">
            <code className="text-xs font-mono text-[#00ff88] break-all leading-relaxed flex-1">
              {encoded.hex}
            </code>
            <button
              onClick={() => copy(encoded.hex)}
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                border border-[#00ff88]/30 bg-[#00ff88]/5 text-[#00ff88]
                hover:bg-[#00ff88]/15 hover:border-[#00ff88]/60 transition-all duration-150
                focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#00ff88]"
              title="Copy hex to clipboard"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Version byte */}
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-medium uppercase tracking-widest text-[#4a5d54] w-24 shrink-0">
            Version byte
          </span>
          <code className="text-xs font-mono text-[#d6ecd9]">{versionHex}</code>
          <span className="text-[10px] text-[#4a5d54]">user namespace (CIP-19 v0)</span>
        </div>

        {/* CIP-19 Byte Visualization */}
        <ByteVisualization bytes={encoded.bytes} />

        {/* CIP-19 Validation */}
        <CIP19Validation bytes={encoded.bytes} />

        {/* Availability check */}
        <NamespaceAvailability namespaceHex={encoded.hex} />
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          variant="ghost"
          size="sm"
          icon={Shuffle}
          onClick={handleRandom}
          className="flex-1"
        >
          Generate Random
        </Button>
      </div>
    </div>
  )
}

// ─── Right panel: Namespace Lookup ───────────────────────────────────────────

function NamespaceLookup() {
  const [hexInput, setHexInput] = useState('')
  const [decoded, setDecoded] = useState(null)
  const [decodeError, setDecodeError] = useState('')

  const handleDecode = () => {
    try {
      const result = decodeNamespace(hexInput.trim())
      setDecoded(result)
      setDecodeError('')
    } catch (err) {
      setDecodeError(err.message)
      setDecoded(null)
    }
  }

  const hexForLink = decoded ? decoded.raw.slice(2) : ''
  const celeniumUrl = `https://celenium.io/namespace/${hexForLink}`

  // Build bytes from decoded hex for visualization
  const decodedBytes = decoded
    ? (() => {
        const clean = decoded.raw.startsWith('0x') ? decoded.raw.slice(2) : decoded.raw
        return new Uint8Array(clean.match(/.{2}/g).map(b => parseInt(b, 16)))
      })()
    : null

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div>
        <h2 className="text-base font-semibold text-[#d6ecd9] mb-0.5">Namespace Lookup</h2>
        <p className="text-xs text-[#4a5d54]">Decode a hex namespace and inspect on-chain activity</p>
      </div>

      {/* Hex input */}
      <div>
        <label className="block text-xs font-medium text-[#6b8f78] mb-1.5 uppercase tracking-wider">
          Namespace hex (29 bytes)
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={hexInput}
            onChange={(e) => setHexInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleDecode()}
            placeholder="0x00000000000000000000000000000000000000..."
            className="flex-1 bg-[#000000] border border-[#183024] rounded-lg px-4 py-3 text-[#d6ecd9] text-sm font-mono
              placeholder:text-[#2d4035] transition-all duration-150 outline-none
              focus:border-[#00ff88] focus:ring-1 focus:ring-[#00ff88]"
          />
          <Button
            variant="secondary"
            size="md"
            icon={Search}
            onClick={handleDecode}
            disabled={!hexInput.trim()}
          >
            Decode
          </Button>
        </div>
        {decodeError && (
          <p className="mt-1.5 text-xs text-red-400">{decodeError}</p>
        )}
      </div>

      {/* Decoded result */}
      {decoded && (
        <div className="rounded-xl border border-[#183024] bg-[#050a07] p-4 space-y-4">
          <span className="text-[10px] font-medium uppercase tracking-widest text-[#4a5d54]">Decoded</span>

          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs text-[#4a5d54] shrink-0 w-20">Version</span>
              <code className="text-xs font-mono text-[#d6ecd9]">
                0x{decoded.version.toString(16).padStart(2, '0')}
              </code>
            </div>
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs text-[#4a5d54] shrink-0 w-20">ID (text)</span>
              <code className="text-xs font-mono text-[#00ff88] text-right break-all">
                {decoded.id || <span className="text-[#4a5d54] italic">raw bytes (non-UTF8)</span>}
              </code>
            </div>
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs text-[#4a5d54] shrink-0 w-20">Raw hex</span>
              <code className="text-xs font-mono text-[#d6ecd9] text-right break-all">
                {truncateHex(decoded.raw, 24)}
              </code>
            </div>
          </div>

          {/* Byte visualization for decoded namespace */}
          {decodedBytes && <ByteVisualization bytes={decodedBytes} />}

          {/* CIP-19 validation for decoded namespace */}
          {decodedBytes && <CIP19Validation bytes={decodedBytes} />}

          {/* Availability for decoded namespace */}
          <NamespaceAvailability namespaceHex={decoded.raw} />

          <a
            href={celeniumUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-[#00ff88] hover:text-[#33ff9f] transition-colors duration-150"
          >
            View on Celenium
            <ExternalLink size={11} />
          </a>
        </div>
      )}

      {!decoded && (
        <p className="text-xs text-[#2d4035]">
          Paste a 29-byte hex namespace above to decode and validate it.
        </p>
      )}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function NamespaceExplorer() {
  return (
    <div className="min-h-screen bg-[#000000] text-[#d6ecd9] px-4 py-8">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* Page header */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rounded border border-[#00ff88]/30 bg-[#00ff88]/10 px-2 py-0.5 text-xs text-[#00ff88] font-medium">
              Celestia DA
            </span>
            <span className="text-xs text-[#4a5d54]">CIP-19 namespace tooling</span>
          </div>
          <h1 className="text-2xl font-bold text-[#d6ecd9] mb-1">Namespace Explorer</h1>
          <p className="text-sm text-[#4a5d54] max-w-2xl">
            Create, encode, and inspect Celestia namespaces. CIP-19 v0 namespaces are 29 bytes:
            1 version byte (0x00) + 28 ID bytes (first 18 zero-padded, last 10 for user data).
          </p>
        </div>

        {/* Two-panel layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Encoder */}
          <div className="rounded-xl border border-[#183024] bg-[#050a07] p-6">
            <NamespaceEncoder />
          </div>

          {/* Right: Lookup */}
          <div className="rounded-xl border border-[#183024] bg-[#050a07] p-6">
            <NamespaceLookup />
          </div>
        </div>

      </div>
    </div>
  )
}
