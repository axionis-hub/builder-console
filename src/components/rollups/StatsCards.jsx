import React from 'react'
import { Layers, Database, Box, Activity } from 'lucide-react'

function formatBytes(bytes) {
  if (bytes == null) return '—'
  if (bytes < 1073741824) return (bytes / 1048576).toFixed(0) + ' MB'
  if (bytes < 1099511627776) return (bytes / 1073741824).toFixed(1) + ' GB'
  return (bytes / 1099511627776).toFixed(2) + ' TB'
}

function formatNumber(n) {
  if (n == null) return '—'
  return Number(n).toLocaleString()
}

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent/10 border border-accent/20">
          <Icon className="h-3.5 w-3.5 text-accent" />
        </div>
        <span className="text-[11px] text-text-secondary uppercase tracking-wider">{label}</span>
      </div>
      <div className="font-mono font-bold text-xl text-text-primary">{value}</div>
      {sub && <div className="text-[11px] text-text-secondary mt-1">{sub}</div>}
    </div>
  )
}

function StatCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-md skeleton" />
        <div className="skeleton h-3 w-20 rounded" />
      </div>
      <div className="skeleton h-6 w-24 rounded mb-1" />
      <div className="skeleton h-3 w-16 rounded" />
    </div>
  )
}

export default function StatsCards({ stats, namespaces, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
    )
  }

  const totalBlobs = namespaces?.reduce((sum, ns) => sum + (ns.blobs_count || 0), 0) || 0
  const totalSize = namespaces?.reduce((sum, ns) => sum + (ns.size || 0), 0) || 0
  const activeCount = namespaces?.filter(ns => {
    if (!ns.last_message_time) return false
    return Date.now() - new Date(ns.last_message_time).getTime() < 7 * 86400000
  }).length || 0

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        icon={Layers}
        label="Namespaces"
        value={formatNumber(stats?.totalNamespaces || namespaces?.length)}
        sub="Active on Celestia"
      />
      <StatCard
        icon={Database}
        label="Total DA Posted"
        value={formatBytes(stats?.totalBlobsSize || totalSize)}
        sub="All-time volume"
      />
      <StatCard
        icon={Activity}
        label="Total Blobs"
        value={formatNumber(totalBlobs)}
        sub="Across all namespaces"
      />
      <StatCard
        icon={Box}
        label="Active (7d)"
        value={formatNumber(activeCount)}
        sub="Namespaces with recent activity"
      />
    </div>
  )
}
