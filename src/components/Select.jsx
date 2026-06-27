import React from 'react'
import { ChevronDown } from 'lucide-react'

export default function Select({
  value,
  onChange,
  options = [],
  label,
  placeholder = 'Select an option',
  disabled = false,
  className = '',
}) {
  return (
    <div className={['flex flex-col gap-1.5', className].join(' ')}>
      {label && (
        <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled}
          className={[
            'w-full appearance-none rounded-lg border border-border bg-surface',
            'px-3 py-2 pr-9 text-sm text-text-primary',
            'transition-all duration-150',
            'hover:border-accent/50',
            'focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30',
            'disabled:opacity-40 disabled:cursor-not-allowed',
            !value ? 'text-text-secondary' : '',
          ].join(' ')}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => {
            const optValue = typeof opt === 'string' ? opt : opt.value
            const optLabel = typeof opt === 'string' ? opt : opt.label
            return (
              <option key={optValue} value={optValue}>
                {optLabel}
              </option>
            )
          })}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
      </div>
    </div>
  )
}
