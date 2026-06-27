import React, { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Menu, X, Search, Upload, FileCode, Calculator } from 'lucide-react'
import Sidebar from './Sidebar.jsx'

const SECTION_TITLES = {
  '/namespace': { title: 'Namespace Explorer', icon: Search, subtitle: 'Create, search, and manage Celestia namespaces' },
  '/blob':      { title: 'Blob Publisher', icon: Upload, subtitle: 'Submit data blobs to the Celestia DA layer' },
  '/config':    { title: 'DA Config Generator', icon: FileCode, subtitle: 'Generate rollup DA integration configs' },
  '/cost':      { title: 'Cost Calculator', icon: Calculator, subtitle: 'Estimate DA costs vs Ethereum' },
}

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  const section = SECTION_TITLES[location.pathname]
  const SectionIcon = section?.icon

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content column */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex h-16 items-center gap-4 border-b border-border bg-surface/80 backdrop-blur-sm px-5 shrink-0">
          {/* Mobile hamburger */}
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            className="flex items-center justify-center h-8 w-8 rounded-lg border border-border text-text-secondary hover:text-text-primary hover:bg-surface-light transition-all lg:hidden"
            aria-label="Toggle navigation"
          >
            {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          {/* Section title */}
          <div className="flex items-center gap-2.5">
            {SectionIcon && (
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent/10 border border-accent/20">
                <SectionIcon className="h-3.5 w-3.5 text-accent" />
              </div>
            )}
            <div>
              <h1 className="text-sm font-semibold text-text-primary leading-tight">
                {section?.title ?? 'Axionis DA Console'}
              </h1>
              {section?.subtitle && (
                <p className="text-[11px] text-text-secondary leading-tight">
                  {section.subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="ml-auto" />
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
