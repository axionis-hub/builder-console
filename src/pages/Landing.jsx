import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Upload, FileCode, Calculator, Activity, ArrowRight, Github, ExternalLink, Shield, Globe, Zap } from 'lucide-react'
import AnimatedBackground from '../components/AnimatedBackground.jsx'
import Button from '../components/Button.jsx'
import OnboardingModal from '../components/OnboardingModal.jsx'

const FEATURES = [
  {
    icon: Search,
    title: 'Namespace Explorer',
    description: 'Create and search Celestia namespaces. Encode human-readable names to 29-byte hex identifiers, browse blob activity, and manage your rollup\'s data partition.',
    path: '/namespace',
    badge: 'Explore',
    badgeColor: 'text-[#00ff88] bg-[#00ff88]/10 border-[#00ff88]/30',
  },
  {
    icon: Upload,
    title: 'Blob Publisher',
    description: 'Submit arbitrary data blobs to the Celestia DA layer. Preview encoded payloads, track submission history, and verify on-chain inclusion via Celenium.',
    path: '/blob',
    badge: 'Publish',
    badgeColor: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
  },
  {
    icon: FileCode,
    title: 'DA Config Generator',
    description: 'Generate production-ready DA configurations for Rollkit, OP Stack, and Arbitrum Orbit. Includes namespace binding, gas pricing, and integration instructions.',
    path: '/config',
    badge: '3 Frameworks',
    badgeColor: 'text-rose-400 bg-rose-400/10 border-rose-400/30',
  },
  {
    icon: Calculator,
    title: 'Cost Calculator',
    description: 'Estimate Celestia DA costs for your rollup workload. Compare blob pricing against Ethereum calldata and EIP-4844 blobs with real-time TIA/USD rates.',
    path: '/cost',
    badge: 'Compare',
    badgeColor: 'text-sky-400 bg-sky-400/10 border-sky-400/30',
  },
]

const STATS = [
  { label: 'Developer tools', value: '4 DA Tools' },
  { label: 'Rollkit · OP Stack · Arbitrum', value: '3 Frameworks' },
  { label: 'Mainnet · Mocha · Arabica', value: '3 Networks' },
]

const WHY_ITEMS = [
  {
    icon: Zap,
    title: 'Modular by Design',
    description:
      'Celestia decouples data availability from execution, letting you choose your own execution and settlement layers while inheriting Celestia\'s DA guarantees.',
  },
  {
    icon: Shield,
    title: 'Data Availability Sampling',
    description:
      'Light nodes verify data availability without downloading full blocks. DAS enables the network to scale block size while maintaining decentralization.',
  },
  {
    icon: Globe,
    title: 'Sovereign Rollups',
    description:
      'Publish your rollup\'s transaction data as blobs on Celestia. Your rollup retains full sovereignty over its state transition rules and upgrade path.',
  },
]

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="relative min-h-screen bg-background overflow-x-hidden">
      <AnimatedBackground />

      {/* Nav bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-border/50 bg-background/80 backdrop-blur-sm">
        <div className="flex items-center gap-2.5">
          <img src="https://i.postimg.cc/PrBtL2d2/Axionis.png" alt="Axionis" className="h-8 w-8 object-contain" />
          <div>
            <span className="text-sm font-semibold text-text-primary">Axionis</span>
            <span className="ml-1.5 text-sm text-text-secondary">DA Console</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="https://docs.celestia.org"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Celestia Docs
          </a>
          <a
            href="https://github.com/celestiaorg"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            <Github className="h-3.5 w-3.5" />
            GitHub
          </a>
          <Button variant="primary" size="sm" onClick={() => navigate('/namespace')}>
            Open Console
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-5xl px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-8 rounded-full border border-accent/30 bg-accent/10 text-xs font-medium text-accent animate-fade-in">
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          Powered by AxionisHub Validator · Celestia DA Layer
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-text-primary leading-tight tracking-tight animate-slide-up mb-6">
          Axionis{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent-hover">
            DA Console
          </span>
        </h1>

        <p className="mx-auto max-w-2xl text-lg text-text-secondary leading-relaxed animate-slide-up mb-10" style={{ animationDelay: '0.1s' }}>
          Developer tools for integrating Celestia's modular data availability layer into your rollup stack.
          Manage namespaces, publish blobs, generate configs, and estimate costs.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <Button
            variant="primary"
            size="lg"
            icon={ArrowRight}
            iconPosition="right"
            onClick={() => navigate('/namespace')}
          >
            Start Building
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/network')}
          >
            View Network
          </Button>
        </div>
      </section>

      {/* Stats bar */}
      <section className="relative z-10 border-y border-border/50 bg-surface/40 backdrop-blur-sm py-8">
        <div className="mx-auto max-w-4xl px-6 grid grid-cols-3 gap-8">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl font-bold text-text-primary mb-1">{stat.value}</div>
              <div className="text-xs text-text-secondary/60 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature cards */}
      <section className="relative z-10 mx-auto max-w-5xl px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary mb-3">
            Everything you need to integrate Celestia DA
          </h2>
          <p className="text-text-secondary max-w-xl mx-auto">
            End-to-end tooling for rollup developers building on Celestia's modular data availability layer.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon
            return (
              <button
                key={f.title}
                onClick={() => navigate(f.path)}
                className="group text-left rounded-xl border border-border bg-surface p-6 hover:border-accent/50 hover:shadow-glow-sm hover:bg-surface-light transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 border border-accent/20 group-hover:bg-accent/20 transition-colors">
                    <Icon className="h-5 w-5 text-accent" />
                  </div>
                  <span className={['text-[11px] font-medium px-2 py-0.5 rounded-full border', f.badgeColor].join(' ')}>
                    {f.badge}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-text-primary mb-2 group-hover:text-accent transition-colors">
                  {f.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {f.description}
                </p>
                <div className="mt-4 flex items-center gap-1 text-xs font-medium text-accent opacity-0 group-hover:opacity-100 transition-opacity">
                  Open tool <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Why Celestia section */}
      <section className="relative z-10 border-t border-border/50 bg-surface/20 py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-text-primary mb-3">
              Why Celestia's Modular Architecture?
            </h2>
            <p className="text-text-secondary max-w-xl mx-auto">
              The first modular blockchain network designed to scale data availability independently from execution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WHY_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="rounded-xl border border-border bg-surface p-6">
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 border border-accent/20">
                    <Icon className="h-4.5 w-4.5 text-accent" style={{ height: 18, width: 18 }} />
                  </div>
                  <h3 className="text-sm font-semibold text-text-primary mb-2">{item.title}</h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{item.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA footer */}
      <section className="relative z-10 py-20">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary mb-4">
            Ready to integrate Celestia DA?
          </h2>
          <p className="text-text-secondary mb-8">
            Start with the Namespace Explorer and be publishing blobs in minutes.
          </p>
          <Button
            variant="primary"
            size="lg"
            icon={ArrowRight}
            iconPosition="right"
            onClick={() => navigate('/namespace')}
          >
            Start with Namespace Explorer
          </Button>

          {/* Lumina note */}
          <p className="mt-8 text-xs text-[#6b8279]">
            Looking to run a light node?{' '}
            <a
              href="https://lumina.rs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#d6ecd9] transition-colors"
            >
              Try Lumina — a browser-native Celestia light node
              <ExternalLink className="h-3 w-3" />
            </a>
          </p>
        </div>
      </section>

      {/* Page footer */}
      <footer className="relative z-10 border-t border-border/50 py-6 px-6">
        <div className="mx-auto max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-secondary/60">
          <span>Axionis DA Console · AxionisHub Validator</span>
          <div className="flex items-center gap-4">
            <a href="https://celestia.org" target="_blank" rel="noopener noreferrer" className="hover:text-text-secondary transition-colors">
              celestia.org
            </a>
            <a href="https://docs.celestia.org" target="_blank" rel="noopener noreferrer" className="hover:text-text-secondary transition-colors">
              Docs
            </a>
            <a href="https://github.com/celestiaorg" target="_blank" rel="noopener noreferrer" className="hover:text-text-secondary transition-colors">
              GitHub
            </a>
          </div>
        </div>
      </footer>

      <OnboardingModal onNavigate={(path) => navigate(path)} />
    </div>
  )
}
