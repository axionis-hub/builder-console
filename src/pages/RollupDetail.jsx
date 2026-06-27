import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Globe, Twitter, ExternalLink, Database, Layers, Clock } from 'lucide-react'
import { fetchNamespaces } from '../api/rollups.js'
import { getCategoryForNamespace, NAMESPACE_PROJECTS } from '../data/rollupCategories.js'
import Button from '../components/Button.jsx'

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

function formatDate(ts) {
  if (!ts) return '—'
  return new Date(ts).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: false,
  })
}

export default function RollupDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [ns, setNs] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchNamespaces('mainnet')
      .then(list => {
        const found = list.find(n =>
          n.name === slug || n.name === decodeURIComponent(slug) || String(n.id) === slug
        )
        setNs(found || null)
      })
      .catch(() => setNs(null))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="p-6 lg:p-8 max-w-3xl mx-auto">
        <div className="skeleton h-8 w-48 rounded mb-4" />
        <div className="skeleton h-4 w-96 rounded mb-8" />
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="skeleton h-24 rounded-xl" />
          <div className="skeleton h-24 rounded-xl" />
          <div className="skeleton h-24 rounded-xl" />
        </div>
        <div className="skeleton h-48 rounded-xl" />
      </div>
    )
  }

  if (!ns) {
    return (
      <div className="p-6 lg:p-8 max-w-3xl mx-auto text-center py-20">
        <p className="text-text-secondary mb-4">Namespace "{slug}" not found.</p>
        <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/rollups')}>
          Back to Ecosystem
        </Button>
      </div>
    )
  }

  const name = ns.name || '???'
  const project = NAMESPACE_PROJECTS[name.toLowerCase()] || {}
  const category = getCategoryForNamespace(name)
  const displayName = project.fullName || name

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      {/* Back */}
      <button
        onClick={() => navigate('/rollups')}
        className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Ecosystem
      </button>

      {/* Header */}
      <div className="flex items-start gap-4 mb-6">
        <div className="w-14 h-14 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent font-display font-bold text-lg shrink-0">
          {displayName.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="font-display font-bold text-xl text-text-primary">{displayName}</h1>
          <p className="text-xs text-text-secondary font-mono mt-0.5">{ns.namespace_id}</p>
          <div className="flex items-center gap-2 mt-2">
            {project.stack && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-accent/10 text-accent border border-accent/20">
                {project.stack}
              </span>
            )}
            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-surface-light text-text-secondary border border-border">
              {category}
            </span>
          </div>
        </div>
      </div>

      {/* Links */}
      {(project.website || project.twitter) && (
        <div className="flex items-center gap-3 mb-6">
          {project.website && (
            <a
              href={project.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-accent hover:underline"
            >
              <Globe className="w-4 h-4" /> Website <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {project.twitter && (
            <a
              href={project.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-accent hover:underline"
            >
              <Twitter className="w-4 h-4" /> Twitter <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 mb-2">
            <Layers className="w-4 h-4 text-accent" />
            <span className="text-[11px] text-text-secondary uppercase tracking-wider">Total Blobs</span>
          </div>
          <div className="font-mono font-bold text-xl text-text-primary">{formatNumber(ns.blobs_count)}</div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 mb-2">
            <Database className="w-4 h-4 text-accent" />
            <span className="text-[11px] text-text-secondary uppercase tracking-wider">DA Size</span>
          </div>
          <div className="font-mono font-bold text-xl text-text-primary">{formatBytes(ns.size)}</div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-accent" />
            <span className="text-[11px] text-text-secondary uppercase tracking-wider">Last Height</span>
          </div>
          <div className="font-mono font-bold text-xl text-text-primary">{formatNumber(ns.last_height)}</div>
        </div>
      </div>

      {/* Detail rows */}
      <div className="rounded-xl border border-border bg-surface overflow-hidden">
        <DetailRow label="Namespace ID" value={ns.namespace_id} mono />
        <DetailRow label="Hash" value={ns.hash} mono />
        <DetailRow label="Version" value={ns.version ?? '—'} />
        <DetailRow label="PFB Count" value={formatNumber(ns.pfb_count)} />
        <DetailRow label="Last Active" value={formatDate(ns.last_message_time)} />
        <DetailRow label="Reserved" value={ns.reserved ? 'Yes' : 'No'} last />
      </div>

      {/* Celenium attribution */}
      <div className="mt-8 pt-4 border-t border-border flex items-center justify-center gap-1.5 text-[11px] text-text-secondary">
        Data provided by{' '}
        <a href="https://celenium.io" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline inline-flex items-center gap-1">
          Celenium API <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  )
}

function DetailRow({ label, value, mono, last }) {
  return (
    <div
      className="flex items-center px-5 py-3.5"
      style={{ borderBottom: last ? 'none' : '1px solid rgba(24,48,36,0.4)' }}
    >
      <span className="text-text-secondary text-[13px] w-36 shrink-0">{label}</span>
      <span className={`text-text-primary text-sm flex-1 min-w-0 truncate ${mono ? 'font-mono text-xs' : ''}`}>
        {value}
      </span>
    </div>
  )
}
