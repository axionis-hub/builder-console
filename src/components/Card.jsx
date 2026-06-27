import React from 'react'

export default function Card({
  children,
  title,
  description,
  icon: Icon,
  glow = false,
  selected = false,
  className = '',
  onClick,
  padding = 'p-6',
}) {
  const isClickable = typeof onClick === 'function'

  return (
    <div
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => e.key === 'Enter' && onClick(e) : undefined}
      className={[
        'rounded-xl border bg-surface transition-all duration-200',
        selected
          ? 'border-accent/70 shadow-[0_0_0_1px_rgba(0,255,136,0.35)]'
          : glow
            ? 'border-border hover:border-accent/50 hover:shadow-glow-sm hover:bg-surface-light'
            : 'border-border hover:border-[#183024] hover:bg-[#050a07]',
        isClickable ? 'cursor-pointer active:scale-[0.99]' : '',
        padding,
        className,
      ].join(' ')}
    >
      {(Icon || title || description) && (
        <div className="mb-4">
          {Icon && (
            <div className="mb-3 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-accent/10 border border-accent/20">
              <Icon className="h-5 w-5 text-accent" />
            </div>
          )}
          {title && (
            <h3 className="text-base font-semibold text-text-primary mb-1">{title}</h3>
          )}
          {description && (
            <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
          )}
        </div>
      )}
      {children}
    </div>
  )
}
