import React, { useState } from 'react'
import { ExternalLink, Globe, Twitter } from 'lucide-react'
import { getCategoryForNamespace, NAMESPACE_PROJECTS } from '../../data/rollupCategories.js'

function formatBytes(bytes) {
  if (bytes == null || bytes === 0) return '0 B'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
  if (bytes < 1073741824) return (bytes / 1048576).toFixed(1) + ' MB'
  if (bytes < 1099511627776) return (bytes / 1073741824).toFixed(2) + ' GB'
  return (bytes / 1099511627776).toFixed(2) + ' TB'
}

function formatNumber(n) {
  if (n == null) return '—'
  return Number(n).toLocaleString()
}

function timeAgo(ts) {
  if (!ts) return ''
  const s = Math.floor((Date.now() - new Date(ts).getTime()) / 1000)
  if (s < 60) return s + 's ago'
  if (s < 3600) return Math.floor(s / 60) + 'm ago'
  if (s < 86400) return Math.floor(s / 3600) + 'h ago'
  return Math.floor(s / 86400) + 'd ago'
}

function formatStack(stack) {
  if (!stack) return null
  return stack
}

export default function NamespaceCard({ ns, onClick }) {
  const [imgError, setImgError] = useState(false)
  const name = ns.name || ns.namespace_id?.slice(-10) || '???'
  const project = NAMESPACE_PROJECTS[name.toLowerCase()] || {}
  const category = getCategoryForNamespace(name)
  const displayName = project.fullName || name
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <div
      onClick={onClick}
      className="group rounded-xl border border-border bg-surface hover:border-accent/40 hover:shadow-glow-sm transition-all duration-200 cursor-pointer overflow-hidden"
    >
      <div className="p-5">
        {/* Header: avatar + name + links */}
        <div className="flex items-start gap-3 mb-3">
          {/* Avatar */}
          <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center text-accent font-display font-bold text-sm shrink-0">
            {initial}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-text-primary truncate">{displayName}</h3>
              {/* External links */}
              <div className="flex items-center gap-1 ml-auto shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                {project.website && (
                  <a href={project.website} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="text-text-secondary hover:text-accent transition-colors">
                    <Globe className="w-3.5 h-3.5" />
                  </a>
                )}
                {project.twitter && (
                  <a href={project.twitter} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="text-text-secondary hover:text-accent transition-colors">
                    <Twitter className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
            <p className="text-[11px] text-text-secondary font-mono truncate mt-0.5">{ns.namespace_id?.slice(0, 16)}...{ns.namespace_id?.slice(-8)}</p>
          </div>
        </div>

        {/* Tags */}
        <div className="flex items-center gap-1.5 mb-3 flex-wrap">
          {project.stack && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-accent/10 text-accent border border-accent/20">
              {formatStack(project.stack)}
            </span>
          )}
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-surface-light text-text-secondary border border-border">
            {category}
          </span>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div>
            <div className="text-[10px] text-text-secondary uppercase tracking-wider">Blobs</div>
            <div className="text-sm font-mono font-medium text-text-primary">{formatNumber(ns.blobs_count)}</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-text-secondary uppercase tracking-wider">DA Size</div>
            <div className="text-sm font-mono font-medium text-text-primary">{formatBytes(ns.size)}</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-text-secondary uppercase tracking-wider">Last Active</div>
            <div className="text-xs text-text-secondary">{timeAgo(ns.last_message_time)}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function NamespaceCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden">
      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg skeleton shrink-0" />
          <div className="flex-1">
            <div className="skeleton h-4 w-28 mb-1.5 rounded" />
            <div className="skeleton h-3 w-40 rounded" />
          </div>
        </div>
        <div className="flex gap-1.5 mb-3">
          <div className="skeleton h-5 w-16 rounded-full" />
          <div className="skeleton h-5 w-14 rounded-full" />
        </div>
        <div className="flex justify-between pt-3 border-t border-border">
          <div className="skeleton h-8 w-16 rounded" />
          <div className="skeleton h-8 w-16 rounded" />
          <div className="skeleton h-8 w-14 rounded" />
        </div>
      </div>
    </div>
  )
}
