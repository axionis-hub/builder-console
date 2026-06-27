import React, { useMemo } from 'react'

function seededRandom(seed) {
  let s = seed
  return function () {
    s = (s * 1664525 + 1013904223) & 0xffffffff
    return (s >>> 0) / 0xffffffff
  }
}

export default function AnimatedBackground({ className = '' }) {
  // Generate stable particle positions using a seeded RNG so SSR/hydration is consistent
  const particles = useMemo(() => {
    const rng = seededRandom(42)
    return Array.from({ length: 28 }, (_, i) => ({
      id: i,
      left: rng() * 100,
      top: rng() * 100,
      size: 2 + rng() * 3,
      duration: 8 + rng() * 14,
      delay: rng() * 8,
      opacity: 0.15 + rng() * 0.35,
    }))
  }, [])

  return (
    <div
      className={[
        'pointer-events-none absolute inset-0 overflow-hidden',
        className,
      ].join(' ')}
      aria-hidden="true"
    >
      {/* Subtle dot-grid overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(0,255,136,0.12) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Radial glow at center */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(0,255,136,0.07) 0%, transparent 70%)',
        }}
      />

      {/* Floating particles */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full bg-accent"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: p.size,
            height: p.size,
            opacity: p.opacity,
            animation: `float ${p.duration}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
