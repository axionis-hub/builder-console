import React, { useState, useEffect } from 'react'
import { Search, Upload, FileCode, Calculator } from 'lucide-react'

const STEP_TOOLS = [
  {
    icon: Search,
    name: 'Namespace Explorer',
    oneliner: 'Encode names to 29-byte hex IDs and browse blob activity.',
    tag: 'Explore',
  },
  {
    icon: Upload,
    name: 'Blob Publisher',
    oneliner: 'Submit data blobs to Celestia and verify on-chain inclusion.',
    tag: 'Publish',
  },
  {
    icon: FileCode,
    name: 'DA Config',
    oneliner: 'Generate DA configs for Rollkit, OP Stack, and Arbitrum Orbit.',
    tag: '3 frameworks',
  },
  {
    icon: Calculator,
    name: 'Cost Calculator',
    oneliner: 'Compare Celestia blob pricing vs Ethereum calldata and EIP-4844.',
    tag: 'Compare',
  },
]

export default function OnboardingModal({ onNavigate }) {
  const [visible, setVisible] = useState(
    () => localStorage.getItem('axionis-onboarding-done') !== 'true'
  )
  const [step, setStep] = useState(0)
  const [dontShow, setDontShow] = useState(false)
  const [animating, setAnimating] = useState(false)
  const [contentVisible, setContentVisible] = useState(true)
  const [modalVisible, setModalVisible] = useState(false)

  // Entrance animation
  useEffect(() => {
    if (visible) {
      const t = setTimeout(() => setModalVisible(true), 10)
      return () => clearTimeout(t)
    }
  }, [visible])

  if (!visible) return null

  function close() {
    if (dontShow) {
      localStorage.setItem('axionis-onboarding-done', 'true')
    }
    setModalVisible(false)
    setTimeout(() => setVisible(false), 220)
  }

  function changeStep(next) {
    if (animating) return
    setAnimating(true)
    setContentVisible(false)
    setTimeout(() => {
      setStep(next)
      setContentVisible(true)
      setAnimating(false)
    }, 150)
  }

  function goNext() {
    if (step < 3) changeStep(step + 1)
  }

  function goBack() {
    if (step > 0) changeStep(step - 1)
  }

  function handleStartNamespace() {
    close()
    if (onNavigate) onNavigate('/namespace')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{
        backgroundColor: 'rgba(0,0,0,0.70)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        opacity: modalVisible ? 1 : 0,
        transition: 'opacity 200ms ease',
      }}
    >
      {/* Card */}
      <div
        className="w-full max-w-md mx-4 rounded-xl p-8 relative"
        style={{
          background: '#050a07',
          border: '1px solid #183024',
          boxShadow: '0 0 80px rgba(0,255,136,0.08)',
          transform: modalVisible ? 'scale(1)' : 'scale(0.95)',
          opacity: modalVisible ? 1 : 0,
          transition: 'opacity 200ms ease, transform 200ms ease',
        }}
      >
        {/* Step content with fade+slide transition */}
        <div
          style={{
            opacity: contentVisible ? 1 : 0,
            transform: contentVisible ? 'translateY(0)' : 'translateY(8px)',
            transition: 'opacity 150ms ease, transform 150ms ease',
          }}
        >
          {step === 0 && <Step0 onNext={goNext} />}
          {step === 1 && <Step1 />}
          {step === 2 && <Step2 />}
          {step === 3 && (
            <Step3
              dontShow={dontShow}
              setDontShow={setDontShow}
              onStartNamespace={handleStartNamespace}
              onExplore={close}
            />
          )}
        </div>

        {/* Dot indicators — shown on all steps */}
        <div className="flex justify-center gap-2 mt-6 mb-4">
          {[0, 1, 2, 3].map((i) => (
            <button
              key={i}
              onClick={() => i !== step && changeStep(i)}
              className="rounded-full focus:outline-none"
              style={{
                width: 8,
                height: 8,
                background: i === step ? '#00ff88' : '#183024',
                cursor: i === step ? 'default' : 'pointer',
                transition: 'background 200ms',
              }}
              aria-label={`Go to step ${i + 1}`}
            />
          ))}
        </div>

        {/* Navigation buttons — steps 1 & 2 only */}
        {(step === 1 || step === 2) && (
          <div className="flex items-center justify-between mt-2">
            <button
              onClick={goBack}
              className="text-sm font-medium transition-colors"
              style={{ color: '#6b8279' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#d6ecd9')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#6b8279')}
            >
              Back
            </button>
            <button
              onClick={goNext}
              className="text-sm font-semibold px-6 py-2 rounded-lg transition-opacity hover:opacity-90"
              style={{ background: '#00ff88', color: '#000000' }}
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Step 0: Welcome ─────────────────────────────────────────────────── */
function Step0({ onNext }) {
  return (
    <div className="flex flex-col items-center text-center">
      <img
        src="https://i.postimg.cc/PrBtL2d2/Axionis.png"
        alt="Axionis"
        style={{
          width: 80,
          height: 80,
          objectFit: 'contain',
          filter: 'drop-shadow(0 0 20px rgba(0,255,136,0.5))',
          marginBottom: 24,
        }}
      />
      <h2
        className="text-2xl font-bold mb-3"
        style={{ fontFamily: "'Sora', sans-serif", color: '#ffffff' }}
      >
        Welcome to DA Console
      </h2>
      <p className="text-sm leading-relaxed mb-8" style={{ color: '#6b8279' }}>
        Developer tools for integrating Celestia's modular data availability layer into your rollup stack
      </p>
      <button
        onClick={onNext}
        className="font-semibold py-3 px-8 rounded-lg transition-opacity hover:opacity-90"
        style={{ background: '#00ff88', color: '#000000' }}
      >
        Get Started →
      </button>
    </div>
  )
}

/* ── Step 1: What's inside ──────────────────────────────────────────── */
function Step1() {
  return (
    <div>
      <h2
        className="text-xl font-bold text-center mb-6"
        style={{ fontFamily: "'Sora', sans-serif", color: '#ffffff' }}
      >
        Four tools, one console
      </h2>
      <div className="grid grid-cols-2 gap-3">
        {STEP_TOOLS.map(({ icon: Icon, name, oneliner, tag }) => (
          <div
            key={name}
            className="rounded-lg p-4 text-center"
            style={{
              background: '#0a1510',
              border: '1px solid #183024',
            }}
          >
            <div className="flex justify-center mb-2">
              <Icon style={{ width: 22, height: 22, color: '#00ff88' }} />
            </div>
            <div className="text-sm font-semibold mb-1" style={{ color: '#d6ecd9' }}>
              {name}
            </div>
            <div className="text-xs leading-snug mb-2" style={{ color: '#6b8279' }}>
              {oneliner}
            </div>
            <span
              className="inline-block rounded-full px-2 py-0.5 mt-1"
              style={{
                fontSize: 10,
                color: '#00ff88',
                background: 'rgba(0,255,136,0.10)',
                border: '1px solid rgba(0,255,136,0.20)',
              }}
            >
              {tag}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Step 2: Demo Mode ───────────────────────────────────────────────── */
function Step2() {
  return (
    <div>
      <h2
        className="text-xl font-bold text-center mb-6"
        style={{ fontFamily: "'Sora', sans-serif", color: '#ffffff' }}
      >
        Works out of the box
      </h2>
      <div
        className="rounded-lg p-5"
        style={{
          background: '#0a1510',
          border: '1px solid rgba(0,255,136,0.30)',
          boxShadow: '0 0 20px rgba(0,255,136,0.1)',
        }}
      >
        <div className="flex items-center gap-2 mb-3">
          <span
            className="rounded-full"
            style={{
              display: 'inline-block',
              width: 8,
              height: 8,
              background: '#00ff88',
              animation: 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
              flexShrink: 0,
            }}
          />
          <span
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: '#00ff88' }}
          >
            DEMO MODE ACTIVE
          </span>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: '#d6ecd9' }}>
          No real node required. Simulated data lets you explore every feature risk-free.
          Switch to live mode when you're ready.
        </p>
      </div>
    </div>
  )
}

/* ── Step 3: Ready ──────────────────────────────────────────────────── */
function Step3({ dontShow, setDontShow, onStartNamespace, onExplore }) {
  return (
    <div>
      <h2
        className="text-xl font-bold text-center mb-2"
        style={{ fontFamily: "'Sora', sans-serif", color: '#ffffff' }}
      >
        You're all set
      </h2>
      <p className="text-sm text-center mb-6" style={{ color: '#6b8279' }}>
        Pick your starting point
      </p>

      <button
        onClick={onStartNamespace}
        className="w-full font-semibold py-3 rounded-lg transition-opacity hover:opacity-90"
        style={{ background: '#00ff88', color: '#000000' }}
      >
        Start with Namespace Explorer →
      </button>

      <button
        onClick={onExplore}
        className="w-full font-medium py-3 rounded-lg mt-3 transition-colors"
        style={{
          background: 'transparent',
          border: '1px solid #183024',
          color: '#d6ecd9',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(0,255,136,0.50)')}
        onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#183024')}
      >
        Explore on your own
      </button>

      <div className="flex items-center gap-2 mt-6">
        <input
          id="dont-show"
          type="checkbox"
          checked={dontShow}
          onChange={(e) => setDontShow(e.target.checked)}
          style={{ accentColor: '#00ff88', cursor: 'pointer' }}
        />
        <label htmlFor="dont-show" className="text-xs cursor-pointer" style={{ color: '#6b8279' }}>
          Don't show this again
        </label>
      </div>
    </div>
  )
}
