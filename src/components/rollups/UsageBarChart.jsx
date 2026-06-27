import React from 'react'
import { NAMESPACE_PROJECTS } from '../../data/rollupCategories.js'

function formatBytes(bytes) {
  if (bytes < 1073741824) return (bytes / 1048576).toFixed(0) + ' MB'
  if (bytes < 1099511627776) return (bytes / 1073741824).toFixed(1) + ' GB'
  return (bytes / 1099511627776).toFixed(2) + ' TB'
}

export default function UsageBarChart({ namespaces }) {
  if (!namespaces?.length) return null
  const top = namespaces.slice(0, 8)
  const maxSize = top[0]?.size || 1

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="text-[11px] text-text-secondary uppercase tracking-wider mb-1">Namespace Usage</div>
      <div className="text-xs text-text-secondary mb-4">Top namespaces by DA volume</div>
      <div className="space-y-2.5">
        {top.map((ns, i) => {
          const pct = (ns.size / maxSize) * 100
          const name = ns.name || '???'
          const project = NAMESPACE_PROJECTS[name.toLowerCase()]
          const label = project?.fullName || name
          return (
            <div key={ns.id || i}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-text-primary truncate max-w-[60%]">{label}</span>
                <span className="text-[11px] font-mono text-text-secondary">{formatBytes(ns.size)}</span>
              </div>
              <div className="h-1.5 rounded-full bg-border overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: pct + '%',
                    background: i === 0
                      ? 'linear-gradient(90deg, #00ff88, #4ade80)'
                      : `rgba(0, 255, 136, ${0.6 - i * 0.06})`,
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
