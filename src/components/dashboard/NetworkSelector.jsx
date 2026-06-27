import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Wifi, WifiOff } from 'lucide-react';
import { NETWORKS } from '../../config.js';

const STATUS = {
  mocha: 'online',
  arabica: 'online',
  mainnet: 'online',
};

export default function NetworkSelector({ network, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const current = NETWORKS.find((n) => n.id === network) || NETWORKS[0];

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function select(id) {
    onChange(id);
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative inline-block text-left">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#050a07] border border-[#183024] hover:border-[#00ff88] transition-colors text-sm font-medium text-[#d6ecd9] focus:outline-none focus:ring-2 focus:ring-[#00ff88]"
      >
        <span className={`w-2 h-2 rounded-full ${current.dot} animate-pulse`} />
        <span>{current.label}</span>
        <ChevronDown
          size={14}
          className={`text-[#6b8279] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-52 rounded-xl bg-[#050a07] border border-[#183024] shadow-2xl shadow-black/40 z-50 overflow-hidden">
          {NETWORKS.map((net) => {
            const status = STATUS[net.id] || 'offline';
            const isActive = net.id === network;
            return (
              <button
                key={net.id}
                onClick={() => select(net.id)}
                className={`w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-[#0a1510]/60 transition-colors ${
                  isActive ? 'bg-[#0a1510]/40 text-white' : 'text-[#d6ecd9]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <img src="https://raw.githubusercontent.com/cosmos/chain-registry/master/celestia/images/celestia.png" alt="" className="w-4 h-4 object-contain" />
                  <span className={`w-2 h-2 rounded-full ${net.dot}`} />
                  <span className="font-medium">{net.label}</span>
                </div>
                <div className="flex items-center gap-1">
                  {status === 'online' ? (
                    <Wifi size={12} className="text-emerald-400" />
                  ) : (
                    <WifiOff size={12} className="text-red-400" />
                  )}
                  <span
                    className={`text-xs ${
                      status === 'online' ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {status}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
