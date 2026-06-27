import React from 'react'
import { Check } from 'lucide-react'

export default function StepIndicator({
  number,
  title,
  status = 'pending',
  active = false,
  icon: Icon,
  onClick,
}) {
  // status: 'complete' | 'active' | 'pending' | 'error'
  const isComplete = status === 'complete'
  const isError = status === 'error'
  const isActive = active || status === 'active'

  const circleClass = [
    'flex items-center justify-center w-8 h-8 rounded-full border-2 text-sm font-semibold transition-all duration-200 shrink-0',
    isComplete
      ? 'bg-success border-success text-white'
      : isError
      ? 'bg-danger/20 border-danger text-danger'
      : isActive
      ? 'bg-accent/20 border-accent text-accent animate-glow-pulse'
      : 'bg-surface border-border text-text-secondary',
  ].join(' ')

  const labelClass = [
    'text-sm font-medium transition-colors duration-200',
    isActive ? 'text-text-primary' : isComplete ? 'text-success' : 'text-text-secondary',
  ].join(' ')

  return (
    <button
      onClick={onClick}
      className={[
        'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-left transition-all duration-200 group',
        isActive
          ? 'bg-accent/10 border border-accent/20'
          : 'border border-transparent hover:bg-surface-light hover:border-border',
      ].join(' ')}
    >
      <span className={circleClass}>
        {isComplete ? (
          <Check className="h-4 w-4" />
        ) : Icon ? (
          <Icon className="h-4 w-4" />
        ) : (
          number
        )}
      </span>
      <span className={labelClass}>{title}</span>
      {isActive && (
        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
      )}
    </button>
  )
}
