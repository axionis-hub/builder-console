import { useState, useEffect, useRef } from 'react';
import { Copy, Check, ExternalLink, Layers } from 'lucide-react';
import { CELENIUM_EXPLORER } from '../../config.js';

function timeAgo(isoString) {
  const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (diff < 5) return 'just now';
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

function truncateHash(hash, chars = 8) {
  if (!hash) return '—';
  const h = hash.startsWith('0x') ? hash.slice(2) : hash;
  return `${h.slice(0, chars)}…${h.slice(-4)}`;
}

function truncateAddr(addr, chars = 10) {
  if (!addr) return '—';
  return `${addr.slice(0, chars)}…${addr.slice(-4)}`;
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  function handleCopy(e) {
    e.stopPropagation();
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }
  return (
    <button
      onClick={handleCopy}
      className="p-1 rounded hover:bg-[#183024]/60 transition-colors text-[#6b8279] hover:text-[#d6ecd9]"
      title="Copy block hash"
    >
      {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
    </button>
  );
}

function BlockRow({ block, network, isNewest, index }) {
  const explorerBase = CELENIUM_EXPLORER[network] || CELENIUM_EXPLORER.mocha;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 40);
    return () => clearTimeout(t);
  }, [index]);

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 border-b border-[#183024]/40 last:border-0 transition-all duration-300 group ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
      } ${isNewest ? 'bg-[#00ff88]/5' : 'hover:bg-[#0a1510]/20'}`}
    >
      {/* Height + pulse dot */}
      <div className="flex items-center gap-2 min-w-[90px]">
        {isNewest && (
          <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-ping absolute" />
        )}
        <span
          className={`text-sm font-mono font-semibold ${
            isNewest ? 'text-[#00ff88]' : 'text-[#d6ecd9]'
          }`}
        >
          #{block.height?.toLocaleString()}
        </span>
      </div>

      {/* Hash + copy */}
      <div className="flex items-center gap-1 min-w-[110px]">
        <span className="text-xs font-mono text-[#6b8279]">
          {truncateHash(block.hash, 8)}
        </span>
        <CopyButton text={block.hash || ''} />
      </div>

      {/* Time */}
      <span className="text-xs text-[#4a5d54] min-w-[68px]">
        {timeAgo(block.time)}
      </span>

      {/* Txs */}
      <div className="flex items-center gap-1 min-w-[48px]">
        <span className="text-xs text-[#6b8279]">{block.tx_count ?? 0}</span>
        <span className="text-xs text-[#4a5d54]">txs</span>
      </div>

      {/* Blobs */}
      <div className="flex items-center gap-1 min-w-[60px]">
        <Layers size={11} className="text-violet-400 flex-shrink-0" />
        <span className="text-xs text-[#6b8279]">{block.blobs_count ?? 0}</span>
        <span className="text-xs text-[#4a5d54]">blobs</span>
      </div>

      {/* Proposer (hidden on small screens) */}
      <span className="hidden md:block text-xs font-mono text-[#4a5d54] truncate flex-1">
        {truncateAddr(block.proposer, 18)}
      </span>

      {/* Explorer link */}
      <a
        href={`${explorerBase}/block/${block.height}`}
        target="_blank"
        rel="noopener noreferrer"
        className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-[#6b8279] hover:text-[#00ff88] flex-shrink-0"
        title="View on Celenium"
        onClick={(e) => e.stopPropagation()}
      >
        <ExternalLink size={13} />
      </a>
    </div>
  );
}

export default function BlockFeed({ blocks = [], network = 'mocha', loading }) {
  const prevTopRef = useRef(null);
  const [animKey, setAnimKey] = useState(0);

  // Detect new block and bump animation key
  useEffect(() => {
    if (!blocks.length) return;
    const topHeight = blocks[0]?.height;
    if (prevTopRef.current !== null && topHeight !== prevTopRef.current) {
      setAnimKey((k) => k + 1);
    }
    prevTopRef.current = topHeight;
  }, [blocks]);

  return (
    <div className="bg-[#050a07]/60 border border-[#183024]/60 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#183024]/60">
        <div className="flex items-center gap-2">
          <Layers size={16} className="text-[#00ff88]" />
          <h3 className="text-sm font-semibold text-[#d6ecd9]">Live Block Feed</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-[#6b8279]">Auto-updating</span>
        </div>
      </div>

      {/* Column labels */}
      <div className="flex items-center gap-3 px-4 py-2 border-b border-[#183024]/30 bg-[#000000]/30">
        <span className="text-xs text-[#4a5d54] uppercase tracking-wider min-w-[90px]">Height</span>
        <span className="text-xs text-[#4a5d54] uppercase tracking-wider min-w-[110px]">Hash</span>
        <span className="text-xs text-[#4a5d54] uppercase tracking-wider min-w-[68px]">Age</span>
        <span className="text-xs text-[#4a5d54] uppercase tracking-wider min-w-[48px]">Txs</span>
        <span className="text-xs text-[#4a5d54] uppercase tracking-wider min-w-[60px]">Blobs</span>
        <span className="hidden md:block text-xs text-[#4a5d54] uppercase tracking-wider flex-1">
          Proposer
        </span>
      </div>

      {/* Block rows */}
      <div className="divide-y divide-[#183024]/20 max-h-[420px] overflow-y-auto scrollbar-thin">
        {loading && !blocks.length ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex gap-3 px-4 py-3 animate-pulse">
              <div className="h-3 w-20 bg-[#0a1510]/60 rounded" />
              <div className="h-3 w-28 bg-[#0a1510]/40 rounded" />
              <div className="h-3 w-12 bg-[#0a1510]/40 rounded" />
            </div>
          ))
        ) : (
          blocks.slice(0, 10).map((block, i) => (
            <BlockRow
              key={`${animKey}-${block.height}`}
              block={block}
              network={network}
              isNewest={i === 0}
              index={i}
            />
          ))
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-[#183024]/40 flex justify-end">
        <a
          href={
            network === 'mainnet'
              ? 'https://celenium.io'
              : `https://${network}.celenium.io`
          }
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs text-[#00ff88] hover:text-[#4ade80] transition-colors"
        >
          View all blocks on Celenium
          <ExternalLink size={11} />
        </a>
      </div>
    </div>
  );
}
