import React from 'react'

const config = {
  online: {
    dot: 'bg-success',
    text: 'text-success',
    bg: 'bg-success/10 border-success/30',
    label: 'Online',
    pulse: true,
  },
  active: {
    dot: 'bg-success',
    text: 'text-success',
    bg: 'bg-success/10 border-success/30',
    label: 'Active',
    pulse: true,
  },
  syncing: {
    dot: 'bg-warning',
    text: 'text-warning',
    bg: 'bg-warning/10 border-warning/30',
    label: 'Syncing',
    pulse: true,
  },
  offline: {
    dot: 'bg-danger',
    text: 'text-danger',
    bg: 'bg-danger/10 border-danger/30',
    label: 'Offline',
    pulse: false,
  },
  error: {
    dot: 'bg-danger',
    text: 'text-danger',
    bg: 'bg-danger/10 border-danger/30',
    label: 'Error',
    pulse: false,
  },
  inactive: {
    dot: 'bg-text-secondary',
    text: 'text-text-secondary',
    bg: 'bg-surface border-border',
    label: 'Inactive',
    pulse: false,
  },
  unknown: {
    dot: 'bg-text-secondary',
    text: 'text-text-secondary',
    bg: 'bg-surface border-border',
    label: 'Unknown',
    pulse: false,
  },
}

export default function StatusBadge({ status = 'unknown', label, size = 'sm', className = '' }) {
  const c = config[status] ?? config.unknown
  const displayLabel = label ?? c.label

  const sizeClasses = size === 'xs'
    ? 'text-[10px] px-1.5 py-0.5 gap-1'
    : 'text-xs px-2.5 py-1 gap-1.5'

  return (
    <span
      className={[
        'inline-flex items-center rounded-full border font-medium',
        c.bg,
        c.text,
        sizeClasses,
        className,
      ].join(' ')}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        {c.pulse && (
          <span
            className={[
              'absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping',
              c.dot,
            ].join(' ')}
          />
        )}
        <span className={['relative inline-flex h-2 w-2 rounded-full', c.dot].join(' ')} />
      </span>
      {displayLabel}
    </span>
  )
}
