import React from 'react'

export default function TabGroup({
  tabs = [],
  activeTab,
  onChange,
  className = '',
  size = 'md',
}) {
  const sizeClasses = size === 'sm'
    ? 'text-xs px-3 py-1.5'
    : 'text-sm px-4 py-2'

  return (
    <div
      className={[
        'inline-flex items-center gap-1 p-1 rounded-lg bg-surface border border-border',
        className,
      ].join(' ')}
      role="tablist"
    >
      {tabs.map((tab) => {
        const tabId = typeof tab === 'string' ? tab : tab.id
        const tabLabel = typeof tab === 'string' ? tab : tab.label
        const TabIcon = typeof tab === 'object' ? tab.icon : null
        const isActive = activeTab === tabId

        return (
          <button
            key={tabId}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(tabId)}
            className={[
              'inline-flex items-center gap-2 rounded-md font-medium transition-all duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-surface',
              sizeClasses,
              isActive
                ? 'bg-surface-light text-text-primary border border-border shadow-sm'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-light/50 border border-transparent',
            ].join(' ')}
          >
            {TabIcon && <TabIcon className="h-3.5 w-3.5" />}
            {tabLabel}
          </button>
        )
      })}
    </div>
  )
}
