import React, { useReducer, useState } from 'react';
import { ChevronRight, ChevronLeft, Cpu } from 'lucide-react';
import StepOS from '../components/light-node/StepOS.jsx';
import StepNetwork from '../components/light-node/StepNetwork.jsx';
import StepScript from '../components/light-node/StepScript.jsx';
import HealthCheck from '../components/light-node/HealthCheck.jsx';
import Button from '../components/Button.jsx';

// ---------------------------------------------------------------------------
// State shape & reducer
// ---------------------------------------------------------------------------

const INITIAL_STATE = {
  step: 1,      // 1 | 2 | 3
  os: null,     // 'ubuntu' | 'macos' | 'windows'
  network: null, // 'mocha' | 'arabica' | 'mainnet'
};

function wizardReducer(state, action) {
  switch (action.type) {
    case 'SET_OS':
      return { ...state, os: action.payload };
    case 'SET_NETWORK':
      return { ...state, network: action.payload };
    case 'NEXT':
      return { ...state, step: Math.min(state.step + 1, 3) };
    case 'BACK':
      return { ...state, step: Math.max(state.step - 1, 1) };
    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Step indicator
// ---------------------------------------------------------------------------

const STEPS = [
  { number: 1, label: 'Operating System' },
  { number: 2, label: 'Network' },
  { number: 3, label: 'Install Script' },
];

function StepIndicator({ current }) {
  return (
    <ol className="flex items-center gap-0" aria-label="Wizard progress">
      {STEPS.map((s, i) => {
        const isCompleted = s.number < current;
        const isCurrent = s.number === current;
        const isLast = i === STEPS.length - 1;

        return (
          <React.Fragment key={s.number}>
            <li className="flex items-center gap-2">
              {/* Circle */}
              <span
                className={[
                  'flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-all duration-200',
                  isCompleted
                    ? 'bg-[#00ff88] text-black'
                    : isCurrent
                    ? 'bg-[#00ff88]/20 text-[#00ff88] border border-[#00ff88]/60'
                    : 'bg-[#0a1510] text-[#4a5d54] border border-[#183024]',
                ].join(' ')}
              >
                {isCompleted ? (
                  <svg className="w-3.5 h-3.5" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  s.number
                )}
              </span>

              {/* Label — hide on small screens except current */}
              <span
                className={[
                  'text-sm transition-colors duration-200',
                  isCurrent
                    ? 'text-[#d6ecd9] font-medium'
                    : isCompleted
                    ? 'text-[#6b8279]'
                    : 'text-[#4a5d54] hidden sm:block',
                ].join(' ')}
              >
                {s.label}
              </span>
            </li>

            {/* Connector */}
            {!isLast && (
              <span
                className={[
                  'mx-3 flex-1 h-px min-w-[24px] max-w-[48px] transition-colors duration-200',
                  isCompleted ? 'bg-[#00ff88]/50' : 'bg-[#183024]',
                ].join(' ')}
              />
            )}
          </React.Fragment>
        );
      })}
    </ol>
  );
}

// ---------------------------------------------------------------------------
// Main wizard page
// ---------------------------------------------------------------------------

export default function LightNode() {
  const [state, dispatch] = useReducer(wizardReducer, INITIAL_STATE);
  const [showHealthCheck, setShowHealthCheck] = useState(false);

  const { step, os, network } = state;

  const canProceed =
    (step === 1 && os !== null) ||
    (step === 2 && network !== null) ||
    step === 3;

  const handleNext = () => {
    if (canProceed) dispatch({ type: 'NEXT' });
  };

  const handleBack = () => dispatch({ type: 'BACK' });

  return (
    <div className="min-h-screen bg-[#000000] text-[#d6ecd9]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">

        {/* Page header */}
        <div className="space-y-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#00ff88]/15 border border-[#00ff88]/30">
              <Cpu size={20} className="text-[#00ff88]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#d6ecd9]">Light Node Wizard</h1>
              <p className="text-sm text-[#6b8279]">
                Generate a ready-to-run install script for a Celestia light node in under a minute.
              </p>
            </div>
          </div>

          {/* Explainer strip */}
          <div className="flex flex-wrap gap-4 p-4 rounded-xl border border-[#183024] bg-[#050a07] text-xs text-[#6b8279]">
            <FeaturePill label="Data Availability sampling without full chain history" />
            <FeaturePill label="Trustless verification of block availability" />
            <FeaturePill label="Supports Mocha testnet, Arabica devnet & Mainnet" />
          </div>
        </div>

        {/* Step indicator */}
        <div className="px-1">
          <StepIndicator current={step} />
        </div>

        {/* Step content card */}
        <div className="rounded-2xl border border-[#183024] bg-[#000000] overflow-hidden">
          <div className="p-6 sm:p-8">
            {step === 1 && (
              <StepOS
                selected={os}
                onSelect={(id) => dispatch({ type: 'SET_OS', payload: id })}
              />
            )}

            {step === 2 && (
              <StepNetwork
                selected={network}
                onSelect={(key) => dispatch({ type: 'SET_NETWORK', payload: key })}
              />
            )}

            {step === 3 && os && network && (
              <StepScript
                os={os}
                networkKey={network}
                onVerify={() => setShowHealthCheck(true)}
              />
            )}
          </div>

          {/* Navigation footer */}
          <div className="flex items-center justify-between px-6 sm:px-8 py-4 border-t border-[#183024] bg-[#000000]">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={step === 1}
              icon={ChevronLeft}
              iconPosition="left"
            >
              Back
            </Button>

            <span className="text-xs text-[#4a5d54]">
              Step {step} of {STEPS.length}
            </span>

            {step < 3 ? (
              <Button
                variant="primary"
                onClick={handleNext}
                disabled={!canProceed}
                icon={ChevronRight}
                iconPosition="right"
              >
                Next
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={() => setShowHealthCheck((v) => !v)}
              >
                {showHealthCheck ? 'Hide health check' : 'Open health check'}
              </Button>
            )}
          </div>
        </div>

        {/* Health Check widget — shown after step 3 */}
        {showHealthCheck && step === 3 && network && (
          <div className="animate-slide-up">
            <HealthCheck
              networkKey={network}
              onClose={() => setShowHealthCheck(false)}
            />
          </div>
        )}

      </div>
    </div>
  );
}

function FeaturePill({ label }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] shrink-0" />
      <span>{label}</span>
    </div>
  );
}
