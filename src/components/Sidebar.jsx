import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Search, Upload, FileCode, Calculator } from 'lucide-react'
import StepIndicator from './StepIndicator.jsx'

const STEPS = [
  { id: 'namespace', path: '/namespace', number: 1, title: 'Namespace Explorer', icon: Search },
  { id: 'blob', path: '/blob', number: 2, title: 'Blob Publisher', icon: Upload },
  { id: 'config', path: '/config', number: 3, title: 'DA Config', icon: FileCode },
  { id: 'cost', path: '/cost', number: 4, title: 'Cost Calculator', icon: Calculator },
]

export default function Sidebar({ mobileOpen = false, onClose }) {
  const location = useLocation()
  const navigate = useNavigate()

  const handleNav = (path) => {
    navigate(path)
    onClose?.()
  }

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={[
          'fixed top-0 left-0 z-30 flex h-full w-64 flex-col border-r border-border bg-surface',
          'transition-transform duration-300 ease-in-out',
          'lg:translate-x-0 lg:static lg:z-auto',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        {/* Logo area */}
        <div className="flex h-20 items-center justify-center border-b border-border">
          <img src="https://i.postimg.cc/PrBtL2d2/Axionis.png" alt="Axionis" className="h-14 object-contain" />
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          <p className="px-3 mb-3 text-[10px] font-semibold uppercase tracking-widest text-text-secondary">
            DA Tools
          </p>

          {STEPS.map((step) => {
            const isActive = location.pathname === step.path

            return (
              <StepIndicator
                key={step.id}
                number={step.number}
                title={step.title}
                icon={step.icon}
                active={isActive}
                status={isActive ? 'active' : 'pending'}
                onClick={() => handleNav(step.path)}
              />
            )
          })}
        </nav>

        {/* Footer spacer */}
        <div className="border-t border-border px-5 py-4" />
      </aside>
    </>
  )
}
