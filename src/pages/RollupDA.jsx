import React, { useState } from 'react';
import StepFramework from '../components/rollup-da/StepFramework.jsx';
import StepNamespace from '../components/rollup-da/StepNamespace.jsx';
import StepConfig from '../components/rollup-da/StepConfig.jsx';
import StepSubmit from '../components/rollup-da/StepSubmit.jsx';
import { encodeNamespace } from '../utils/namespaceEncoder.js';

const STEPS = [
  { id: 1, label: 'Framework', description: 'Choose your rollup stack' },
  { id: 2, label: 'Namespace', description: 'Configure your blob namespace' },
  { id: 3, label: 'Config', description: 'Generated DA configuration' },
  { id: 4, label: 'Submit', description: 'Test with a demo blob' },
];

const DEFAULT_NAMESPACE_NAME = 'my-rollup';

export default function RollupDA() {
  const [currentStep, setCurrentStep] = useState(1);
  const [framework, setFramework] = useState('rollkit');
  const [namespaceName, setNamespaceName] = useState(DEFAULT_NAMESPACE_NAME);
  const [namespace, setNamespace] = useState(() => encodeNamespace(DEFAULT_NAMESPACE_NAME));
  const [network, setNetwork] = useState('mocha');

  function canProceed() {
    if (currentStep === 1) return !!framework;
    if (currentStep === 2) return !!namespace && namespaceName.length >= 1;
    if (currentStep === 3) return true;
    return false;
  }

  function handleNext() {
    if (canProceed() && currentStep < STEPS.length) {
      setCurrentStep((s) => s + 1);
    }
  }

  function handleBack() {
    if (currentStep > 1) {
      setCurrentStep((s) => s - 1);
    }
  }

  function handleNamespaceChange(name, encoded) {
    setNamespaceName(name);
    setNamespace(encoded);
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#d6ecd9] px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-8">

        {/* Page header */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rounded border border-[#00ff88]/30 bg-[#00ff88]/10 px-2 py-0.5 text-xs text-[#00ff88] font-medium">
              DA Layer
            </span>
            <span className="text-xs text-[#4a5d54]">Rollup Configuration Wizard</span>
          </div>
          <h1 className="text-2xl font-bold text-[#d6ecd9] mb-1">Rollup DA Quickstart</h1>
          <p className="text-sm text-[#6b8279]">
            Configure your rollup to use Celestia as a data availability layer in four steps.
            Works with Rollkit, OP Stack, and Arbitrum Orbit.
          </p>
        </div>

        {/* Stepper */}
        <div className="relative flex items-start gap-0">
          {STEPS.map((step, index) => {
            const isCompleted = currentStep > step.id;
            const isCurrent = currentStep === step.id;
            const isUpcoming = currentStep < step.id;

            return (
              <React.Fragment key={step.id}>
                {/* Step node */}
                <div className="flex flex-col items-center gap-1.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => isCompleted && setCurrentStep(step.id)}
                    disabled={isUpcoming}
                    className={[
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-all focus:outline-none',
                      isCompleted
                        ? 'border-[#00ff88] bg-[#00ff88] text-black cursor-pointer hover:bg-[#4ade80]'
                        : isCurrent
                        ? 'border-[#00ff88] bg-[#000000] text-[#00ff88]'
                        : 'border-[#183024] bg-[#000000] text-[#4a5d54] cursor-default',
                    ].join(' ')}
                    aria-current={isCurrent ? 'step' : undefined}
                    aria-label={`Step ${step.id}: ${step.label}${isCompleted ? ' (completed)' : ''}`}
                  >
                    {isCompleted ? (
                      <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M3 8l3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : (
                      step.id
                    )}
                  </button>
                  <div className="text-center hidden sm:block">
                    <p className={`text-xs font-medium leading-tight ${isCurrent ? 'text-[#d6ecd9]' : isCompleted ? 'text-[#00ff88]' : 'text-[#4a5d54]'}`}>
                      {step.label}
                    </p>
                    <p className="text-[10px] text-[#4a5d54] mt-0.5 leading-tight max-w-[80px]">
                      {step.description}
                    </p>
                  </div>
                </div>

                {/* Connector line */}
                {index < STEPS.length - 1 && (
                  <div className="flex-1 mt-4 mx-1">
                    <div
                      className={[
                        'h-0.5 w-full transition-all duration-300',
                        isCompleted ? 'bg-[#00ff88]' : 'bg-[#183024]',
                      ].join(' ')}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Step content card */}
        <div className="rounded-2xl border border-[#183024] bg-[#050a07] p-6">
          {currentStep === 1 && (
            <StepFramework
              selected={framework}
              onSelect={(id) => {
                setFramework(id);
              }}
            />
          )}

          {currentStep === 2 && (
            <StepNamespace
              namespaceName={namespaceName}
              onNamespaceChange={handleNamespaceChange}
            />
          )}

          {currentStep === 3 && (
            <StepConfig
              framework={framework}
              namespace={namespace}
              network={network}
              onNetworkChange={setNetwork}
            />
          )}

          {currentStep === 4 && (
            <StepSubmit
              namespace={namespace}
              network={network}
            />
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="flex items-center gap-2 rounded-lg border border-[#183024] bg-[#050a07] px-4 py-2.5 text-sm text-[#6b8279] hover:text-[#d6ecd9] hover:border-[#183024] disabled:opacity-30 disabled:cursor-default transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff88]"
          >
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back
          </button>

          {/* Step indicator for mobile */}
          <span className="text-xs text-[#4a5d54]">
            Step {currentStep} of {STEPS.length}
          </span>

          {currentStep < STEPS.length ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex items-center gap-2 rounded-lg bg-[#00ff88] hover:bg-[#4ade80] disabled:opacity-40 disabled:cursor-default px-5 py-2.5 text-sm font-medium text-black transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff88]"
            >
              Next
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : (
            <div className="flex items-center gap-2 text-sm text-emerald-400 font-medium">
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Setup complete
            </div>
          )}
        </div>

        {/* Summary pill — visible when framework and namespace are both set */}
        {framework && namespace && currentStep >= 2 && (
          <div className="rounded-lg border border-[#183024] bg-[#050a07] px-4 py-3 flex flex-wrap gap-4 text-xs text-[#4a5d54]">
            <span>
              <span className="text-[#6b8279]">Framework:</span>{' '}
              <span className="text-[#d6ecd9]">
                {{ rollkit: 'Rollkit', opstack: 'OP Stack', arbitrum: 'Arbitrum Orbit' }[framework]}
              </span>
            </span>
            {namespace && (
              <span>
                <span className="text-[#6b8279]">Namespace:</span>{' '}
                <span className="font-mono text-[#00ff88]">{namespace.hex?.slice(0, 14)}…</span>
              </span>
            )}
            <span>
              <span className="text-[#6b8279]">Network:</span>{' '}
              <span className="text-[#d6ecd9]">
                {{ mocha: 'Mocha Testnet', arabica: 'Arabica Devnet', mainnet: 'Mainnet' }[network]}
              </span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
