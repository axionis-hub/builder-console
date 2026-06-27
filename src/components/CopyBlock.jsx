import React, { useState } from 'react'
import { Copy, Check, Terminal } from 'lucide-react'

const LANG_LABELS = {
  bash: 'bash',
  sh: 'shell',
  json: 'json',
  toml: 'toml',
  yaml: 'yaml',
  js: 'javascript',
  ts: 'typescript',
  text: 'text',
}

export default function CopyBlock({
  code,
  language = 'bash',
  label,
  showLineNumbers = false,
  className = '',
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const langLabel = label ?? LANG_LABELS[language] ?? language
  const lines = code.split('\n')

  return (
    <div
      className={[
        'rounded-xl border border-border bg-[#000000] overflow-hidden',
        className,
      ].join(' ')}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-surface">
        <div className="flex items-center gap-2">
          {/* macOS-style traffic lights */}
          <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
          <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
          <span className="w-3 h-3 rounded-full bg-[#28c840]" />
          <span className="mx-2 h-3.5 w-px bg-border" />
          <Terminal className="h-3.5 w-3.5 text-text-secondary" />
          <span className="text-xs text-text-secondary font-mono">{langLabel}</span>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium
            text-accent border border-accent/30 bg-accent/5
            hover:bg-accent/15 hover:border-accent/60 transition-all duration-150
            focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check size={12} className="text-success" />
              <span className="text-success">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              Copy
            </>
          )}
        </button>
      </div>

      {/* Code area */}
      <pre className="overflow-x-auto p-4 text-sm font-mono text-[#d6ecd9] leading-relaxed max-h-[480px]">
        {showLineNumbers ? (
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, i) => (
                <tr key={i} className="leading-relaxed">
                  <td className="select-none text-right pr-4 text-text-secondary text-xs w-8 min-w-[2rem]">
                    {i + 1}
                  </td>
                  <td>
                    <code>{line}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <code>{code}</code>
        )}
      </pre>
    </div>
  )
}
