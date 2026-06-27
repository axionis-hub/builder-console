import { useEffect, useRef, useState } from 'react';
import {
  Blocks,
  Clock,
  ShieldCheck,
  Zap,
  Globe,
} from 'lucide-react';

// ─── Animated counter ─────────────────────────────────────────────────────────

function useCountUp(target, duration = 600) {
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);
  const rafRef = useRef(null);

  useEffect(() => {
    if (target === prevRef.current) return;
    const start = prevRef.current;
    const diff = target - start;
    const startTime = performance.now();

    cancelAnimationFrame(rafRef.current);

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
      else prevRef.current = target;
    }

    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return display;
}

// ─── Circular progress ring ───────────────────────────────────────────────────

function Ring({ value, max = 100, size = 48, stroke = 4, color = '#00ff88' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / max) * circ;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1e293b" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.4,0,0.2,1)' }}
      />
    </svg>
  );
}

// ─── Individual metric card ───────────────────────────────────────────────────

function MetricCard({ icon: Icon, label, value, sub, ring, glowColor = 'green', children }) {
  const glowMap = {
    green: 'shadow-[0_0_10px_rgba(0,255,136,0.1)] hover:shadow-[0_0_20px_rgba(0,255,136,0.2)]',
    amber: 'shadow-amber-500/10 hover:shadow-amber-500/20',
    emerald: 'shadow-emerald-500/10 hover:shadow-emerald-500/20',
    violet: 'shadow-violet-500/10 hover:shadow-violet-500/20',
    sky: 'shadow-sky-500/10 hover:shadow-sky-500/20',
    rose: 'shadow-rose-500/10 hover:shadow-rose-500/20',
  };

  const iconColorMap = {
    green: 'text-[#00ff88] bg-[#00ff88]/10',
    amber: 'text-amber-400 bg-amber-500/10',
    emerald: 'text-emerald-400 bg-emerald-500/10',
    violet: 'text-violet-400 bg-violet-500/10',
    sky: 'text-sky-400 bg-sky-500/10',
    rose: 'text-rose-400 bg-rose-500/10',
  };

  return (
    <div
      className={`relative bg-[#050a07]/60 border border-[#183024]/60 rounded-xl p-5 shadow-lg ${glowMap[glowColor]} transition-shadow duration-300 flex flex-col gap-3 overflow-hidden group`}
    >
      {/* subtle corner gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none rounded-xl" />

      <div className="flex items-start justify-between">
        <div className={`p-2 rounded-lg ${iconColorMap[glowColor]}`}>
          <Icon size={18} />
        </div>
        {ring && <div className="opacity-80">{ring}</div>}
      </div>

      <div>
        <p className="text-xs text-[#6b8279] font-medium uppercase tracking-wider mb-1">{label}</p>
        <p className="text-2xl font-bold text-white leading-none">{value}</p>
        {sub && <p className="text-xs text-[#6b8279] mt-1">{sub}</p>}
      </div>

      {children}
    </div>
  );
}

// ─── NetworkStats grid ────────────────────────────────────────────────────────

export default function NetworkStats({ headData, statsData, loading }) {
  const height = useCountUp(headData?.height || 0);
  const namespaces = useCountUp(statsData?.namespaces_count || 0);
  const tps = statsData?.tps ?? 0;
  const avgBlockTime = statsData?.avg_block_time ?? 0;
  const activeVal = statsData?.active_validators ?? 0;
  const totalVal = statsData?.total_validators ?? 100;
  const validatorPct = Math.round((activeVal / totalVal) * 100);

  if (loading && !headData) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="bg-[#050a07]/60 border border-[#183024]/60 rounded-xl p-5 h-36 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* Block Height */}
      <MetricCard
        icon={Blocks}
        label="Block Height"
        value={height.toLocaleString()}
        sub={`+1 block every ~${avgBlockTime}s`}
        glowColor="green"
      />

      {/* Avg Block Time */}
      <MetricCard
        icon={Clock}
        label="Avg Block Time"
        value={`${avgBlockTime}s`}
        sub="Target: 12s"
        glowColor="amber"
      >
        <div className="w-full bg-[#0a1510]/40 rounded-full h-1.5 mt-1">
          <div
            className="h-1.5 rounded-full bg-amber-400 transition-all duration-700"
            style={{ width: `${Math.min((avgBlockTime / 15) * 100, 100)}%` }}
          />
        </div>
      </MetricCard>

      {/* Active Validators */}
      <MetricCard
        icon={ShieldCheck}
        label="Active Validators"
        value={`${activeVal}/${totalVal}`}
        sub={`${validatorPct}% participation`}
        glowColor="emerald"
        ring={
          <Ring
            value={validatorPct}
            max={100}
            size={44}
            stroke={3.5}
            color="#34d399"
          />
        }
      />

      {/* TPS */}
      <MetricCard
        icon={Zap}
        label="Transactions / sec"
        value={tps.toFixed(1)}
        sub="Rolling 5-minute average"
        glowColor="sky"
      />

      {/* Total Namespaces */}
      <MetricCard
        icon={Globe}
        label="Active Namespaces"
        value={namespaces.toLocaleString()}
        sub="Unique DA namespaces registered"
        glowColor="rose"
      />
    </div>
  );
}
