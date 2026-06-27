import { ShieldCheck, Star, TrendingUp, Users, Award, CheckCircle2 } from 'lucide-react';

function Bar({ value, max = 100, color = 'bg-[#00ff88]' }) {
  const pct = Math.min(Math.max((value / max) * 100, 0), 100);
  return (
    <div className="w-full bg-[#0a1510]/40 rounded-full h-2 overflow-hidden">
      <div
        className={`h-2 rounded-full ${color} transition-all duration-700`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function StatRow({ label, value, sub }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-[#183024]/30 last:border-0">
      <span className="text-xs text-[#6b8279]">{label}</span>
      <div className="text-right">
        <span className="text-sm font-semibold text-[#d6ecd9]">{value}</span>
        {sub && <p className="text-xs text-[#4a5d54]">{sub}</p>}
      </div>
    </div>
  );
}

export default function ValidatorInfo({ statsData, validatorsData, loading }) {
  const totalVal = statsData?.total_validators ?? 100;
  const activeVal = statsData?.active_validators ?? 95;
  const stakingRatio = statsData?.staking_ratio ?? 0.62;
  const totalSupply = Number(statsData?.total_supply ?? 1_000_000_000);
  const staked = Number(statsData?.staked ?? 620_000_000);
  const inflation = ((statsData?.inflation ?? 0.08) * 100).toFixed(1);
  const stakingPct = Math.round(stakingRatio * 100);

  // Find Axionis validator
  const axionis = Array.isArray(validatorsData)
    ? validatorsData.find((v) => v.moniker === 'AxionisHub')
    : null;

  function formatM(n) {
    if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return String(n);
  }

  if (loading && !statsData) {
    return (
      <div className="bg-[#050a07]/60 border border-[#183024]/60 rounded-xl p-5 animate-pulse h-64" />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Axionis badge card */}
      {axionis && (
        <div className="relative bg-gradient-to-br from-[#0a4027]/60 to-[#050a07] border border-[#00ff88]/30 rounded-xl p-5 overflow-hidden">
          {/* Glow blob */}
          <div className="absolute -top-6 -right-6 w-24 h-24 bg-[#00ff88]/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#00ff88]/10 rounded-lg">
                <Award size={18} className="text-[#00ff88]" />
              </div>
              <div>
                <p className="text-xs text-[#00ff88] font-medium uppercase tracking-wider">
                  Your Validator
                </p>
                <h4 className="text-base font-bold text-white">AxionisHub</h4>
              </div>
            </div>
            <span className="px-2 py-1 text-xs font-semibold bg-[#00ff88]/10 text-[#00ff88] border border-[#00ff88]/30 rounded-full flex items-center gap-1">
              <Star size={10} fill="currentColor" /> Trusted
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-xs text-[#6b8279] mb-0.5">Rank</p>
              <p className="text-lg font-bold text-[#00ff88]">#{axionis.rank}</p>
            </div>
            <div>
              <p className="text-xs text-[#6b8279] mb-0.5">Commission</p>
              <p className="text-lg font-bold text-white">
                {(parseFloat(axionis.commission) * 100).toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6b8279] mb-0.5">Uptime</p>
              <p className="text-lg font-bold text-emerald-400">{axionis.uptime}%</p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-1.5">
            <CheckCircle2 size={12} className="text-emerald-400" />
            <span className="text-xs text-emerald-400 font-medium">Active — no slashing events</span>
          </div>
        </div>
      )}

      {/* Network-wide validator stats */}
      <div className="bg-[#050a07]/60 border border-[#183024]/60 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Users size={16} className="text-[#6b8279]" />
          <h3 className="text-sm font-semibold text-[#d6ecd9]">Network Validator Set</h3>
        </div>

        {/* Active vs total */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-[#6b8279] mb-1.5">
            <span>Active validators</span>
            <span className="font-semibold text-[#d6ecd9]">
              {activeVal} / {totalVal}
            </span>
          </div>
          <Bar value={activeVal} max={totalVal} color="bg-emerald-500" />
        </div>

        <StatRow
          label="Total validators"
          value={`${totalVal}`}
          sub={`${activeVal} active`}
        />
        <StatRow
          label="Total supply"
          value={`${formatM(totalSupply)} TIA`}
        />
        <StatRow
          label="Total staked"
          value={`${formatM(staked)} TIA`}
          sub={`${stakingPct}% of supply`}
        />
        <StatRow label="Annual inflation" value={`${inflation}%`} />
      </div>

      {/* Staking ratio */}
      <div className="bg-[#050a07]/60 border border-[#183024]/60 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={16} className="text-[#6b8279]" />
          <h3 className="text-sm font-semibold text-[#d6ecd9]">Staking Ratio</h3>
        </div>

        <div className="flex items-end gap-3 mb-3">
          <span className="text-3xl font-bold text-white">{stakingPct}%</span>
          <span className="text-xs text-[#6b8279] mb-1">of total supply</span>
        </div>

        <Bar value={stakingPct} max={100} color="bg-violet-500" />

        <div className="flex justify-between text-xs text-[#4a5d54] mt-1.5">
          <span>0%</span>
          <span>Target: 67%</span>
          <span>100%</span>
        </div>

        {/* Marker line at 67% */}
        <p className="text-xs text-[#6b8279] mt-3">
          {stakingPct >= 67
            ? 'Staking ratio above security threshold.'
            : `${(67 - stakingPct).toFixed(0)}% more stake needed to reach 67% threshold.`}
        </p>
      </div>
    </div>
  );
}
