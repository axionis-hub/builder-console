import React from 'react'

export default function CategoryTabs({ categories, counts, active, onChange }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {categories.map(cat => {
        const isActive = active === cat
        const count = cat === 'All' ? null : counts[cat]
        return (
          <button
            key={cat}
            onClick={() => onChange(cat)}
            className={[
              'px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-all border',
              isActive
                ? 'bg-accent/15 text-accent border-accent/30 shadow-sm'
                : 'bg-surface text-text-secondary border-border hover:text-text-primary hover:border-accent/20',
            ].join(' ')}
          >
            {cat}
            {count != null && (
              <span className={[
                'ml-1.5 text-[11px] font-mono',
                isActive ? 'text-accent/70' : 'text-text-secondary/60',
              ].join(' ')}>
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
