import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { RefreshCw, AlertTriangle, ExternalLink } from 'lucide-react'
import { fetchNamespaces, fetchNetworkStats } from '../api/rollups.js'
import { getCategoryForNamespace, CATEGORIES } from '../data/rollupCategories.js'
import NamespaceCard, { NamespaceCardSkeleton } from '../components/rollups/NamespaceCard.jsx'
import CategoryTabs from '../components/rollups/CategoryTabs.jsx'
import StatsCards from '../components/rollups/StatsCards.jsx'
import UsageBarChart from '../components/rollups/UsageBarChart.jsx'
import Button from '../components/Button.jsx'

const PAGE_SIZE = 20

export default function RollupsEcosystem() {
  const navigate = useNavigate()
  const network = 'mainnet' // could come from NetworkContext

  const [namespaces, setNamespaces] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeCategory, setActiveCategory] = useState('All')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [nsData, statsData] = await Promise.all([
        fetchNamespaces(network),
        fetchNetworkStats(network),
      ])
      setNamespaces(Array.isArray(nsData) ? nsData : [])
      setStats(statsData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [network])

  useEffect(() => { load() }, [load])

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts = {}
    CATEGORIES.forEach(c => { if (c !== 'All') counts[c] = 0 })
    namespaces.forEach(ns => {
      const cat = getCategoryForNamespace(ns.name)
      if (counts[cat] !== undefined) counts[cat]++
      else counts['Other'] = (counts['Other'] || 0) + 1
    })
    return counts
  }, [namespaces])

  // Filtered list
  const filtered = useMemo(() => {
    if (activeCategory === 'All') return namespaces
    return namespaces.filter(ns => getCategoryForNamespace(ns.name) === activeCategory)
  }, [namespaces, activeCategory])

  const visible = filtered.slice(0, visibleCount)
  const hasMore = visibleCount < filtered.length

  // Log uncategorized namespaces for manual mapping
  useEffect(() => {
    if (namespaces.length > 0) {
      const uncategorized = namespaces
        .filter(ns => getCategoryForNamespace(ns.name) === 'Other')
        .map(ns => ns.name)
      if (uncategorized.length > 0) {
        console.log('[RollupsEcosystem] Uncategorized namespaces:', uncategorized)
      }
    }
  }, [namespaces])

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">

      {/* Hero */}
      <div className="relative mb-8 overflow-hidden">
        {/* Decorative glow */}
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-accent/8 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <h1 className="font-display font-bold text-2xl lg:text-3xl text-text-primary tracking-tight mb-2">
            Rollups Ecosystem
          </h1>
          <p className="text-sm text-text-secondary max-w-xl">
            Live namespace activity on the Celestia DA layer. Real-time data from active rollups and applications posting blobs to Celestia.
          </p>
        </div>
      </div>

      {/* Stats cards */}
      <StatsCards stats={stats} namespaces={namespaces} loading={loading} />

      {/* Usage chart + info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-6">
        <div className="lg:col-span-8">
          <UsageBarChart namespaces={namespaces} />
        </div>
        <div className="lg:col-span-4 rounded-xl border border-border bg-surface p-5 flex flex-col justify-between">
          <div>
            <div className="text-[11px] text-text-secondary uppercase tracking-wider mb-1">Latest Block</div>
            <div className="font-mono font-bold text-lg text-text-primary mb-1">
              {stats?.latestBlock ? Number(stats.latestBlock).toLocaleString() : '—'}
            </div>
            <div className="text-[11px] text-text-secondary mb-4">
              Chain: {stats?.chainId || 'celestia'} · {stats?.synced ? 'Synced' : 'Syncing'}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-text-secondary uppercase tracking-wider mb-1">Total Transactions</div>
            <div className="font-mono font-bold text-lg text-text-primary">
              {stats?.totalTx ? Number(stats.totalTx).toLocaleString() : '—'}
            </div>
          </div>
        </div>
      </div>

      {/* Category tabs */}
      <div className="mt-8 mb-5 flex items-center justify-between flex-wrap gap-3">
        <CategoryTabs
          categories={CATEGORIES}
          counts={categoryCounts}
          active={activeCategory}
          onChange={(cat) => { setActiveCategory(cat); setVisibleCount(PAGE_SIZE) }}
        />
        <div className="text-xs text-text-secondary font-mono">
          {filtered.length} namespace{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Error state */}
      {error && !loading && (
        <div className="rounded-xl border border-danger/30 bg-danger/5 p-6 text-center mb-6">
          <AlertTriangle className="w-6 h-6 text-danger mx-auto mb-2" />
          <p className="text-sm text-text-primary mb-3">Could not load namespaces — {error}</p>
          <Button variant="secondary" size="sm" icon={RefreshCw} onClick={load}>
            Retry
          </Button>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => <NamespaceCardSkeleton key={i} />)}
        </div>
      ) : (
        <>
          {visible.length === 0 && !error && (
            <div className="text-center py-16 text-text-secondary text-sm">
              No namespaces found in this category.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {visible.map(ns => (
              <NamespaceCard
                key={ns.id}
                ns={ns}
                onClick={() => navigate(`/rollups/${encodeURIComponent(ns.name || ns.id)}`)}
              />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center mt-6">
              <Button
                variant="secondary"
                onClick={() => setVisibleCount(v => v + PAGE_SIZE)}
              >
                Load more ({filtered.length - visibleCount} remaining)
              </Button>
            </div>
          )}
        </>
      )}

      {/* Celenium attribution */}
      <div className="mt-10 pt-4 border-t border-border flex items-center justify-center gap-1.5 text-[11px] text-text-secondary">
        Data provided by{' '}
        <a
          href="https://celenium.io"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:underline inline-flex items-center gap-1"
        >
          Celenium API <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  )
}
