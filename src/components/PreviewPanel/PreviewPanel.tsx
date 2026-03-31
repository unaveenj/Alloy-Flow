import React, { useMemo, useState, useCallback } from 'react'
import { useGraphStore } from '../../store/graphStore'
import { generateConfig } from '../../generator'

/* ─── Syntax colouriser ────────────────────────────────────────────────────
 * Tokenises River config line-by-line and wraps each token in a coloured
 * span.  Deliberately simple — no regex ambiguity, easy to extend.
 * ───────────────────────────────────────────────────────────────────────── */

function ColourLine({ line, isLast }: { line: string; isLast: boolean }) {
  const nl = isLast ? '' : '\n'

  // Comment lines
  if (line.trimStart().startsWith('//')) {
    return <span style={{ color: '#3D4F66' }}>{line}{nl}</span>
  }

  // Closing brace or plain block opener without label (e.g. `endpoint {`)
  const blockMatch = line.match(/^(\s*)([a-z_]\w*)\s+\{$/)
  if (blockMatch) {
    return (
      <span>
        <span style={{ color: '#7A8AA3' }}>{blockMatch[1]}</span>
        <span style={{ color: '#FF8C42' }}>{blockMatch[2]}</span>
        {' {'}{nl}
      </span>
    )
  }

  // Component header: `loki.write "label" {`
  const compMatch = line.match(/^([a-z][a-z0-9._]*)(\s+"[^"]*")\s+\{/)
  if (compMatch) {
    const rest = line.slice(compMatch[0].length)
    return (
      <span>
        <span style={{ color: '#FF8C42', fontWeight: 500 }}>{compMatch[1]}</span>
        <span style={{ color: '#4ECA8B' }}>{compMatch[2]}</span>
        {' {'}
        {rest}{nl}
      </span>
    )
  }

  // key = "string value"
  const strKvMatch = line.match(/^(\s*)(\w+)(\s*=\s*)"([^"]*)"(.*)$/)
  if (strKvMatch) {
    return (
      <span>
        {strKvMatch[1]}
        <span style={{ color: '#5B8DEF' }}>{strKvMatch[2]}</span>
        <span style={{ color: '#7A8AA3' }}>{strKvMatch[3]}</span>
        <span style={{ color: '#4ECA8B' }}>"{strKvMatch[4]}"</span>
        {strKvMatch[5]}{nl}
      </span>
    )
  }

  // key = non-string value (number, bool, array ref)
  const kvMatch = line.match(/^(\s*)(\w+)(\s*=\s*)(.+)$/)
  if (kvMatch) {
    return (
      <span>
        {kvMatch[1]}
        <span style={{ color: '#5B8DEF' }}>{kvMatch[2]}</span>
        <span style={{ color: '#7A8AA3' }}>{kvMatch[3]}</span>
        <span style={{ color: '#3DD6CD' }}>{kvMatch[4]}</span>
        {nl}
      </span>
    )
  }

  // Closing brace or blank line
  return <span style={{ color: '#7A8AA3' }}>{line}{nl}</span>
}

function ColourizedConfig({ source }: { source: string }) {
  const lines = source.split('\n')
  return (
    <>
      {lines.map((line, i) => (
        <ColourLine key={i} line={line} isLast={i === lines.length - 1} />
      ))}
    </>
  )
}

/* ─── PreviewPanel ─────────────────────────────────────────── */
const PreviewPanel: React.FC = () => {
  const { nodes, edges } = useGraphStore()
  const [copied, setCopied] = useState(false)

  // Re-generate only when nodes or edges change
  const config = useMemo(() => generateConfig(nodes, edges), [nodes, edges])

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(config)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }, [config])

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-af-border flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-sm bg-af-accent opacity-70" />
          <span className="text-[10px] font-mono text-af-text-3">alloy.river</span>
          {nodes.length > 0 && (
            <span className="text-[9px] font-mono text-af-text-3 opacity-60">
              · {nodes.length} block{nodes.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        <button
          onClick={handleCopy}
          disabled={nodes.length === 0}
          className="flex items-center gap-1.5 text-[10px] font-sans text-af-text-3 hover:text-af-text-2 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          {copied ? (
            <>
              <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none" stroke="#4ECA8B" strokeWidth="2" strokeLinecap="round">
                <path d="M2 6 L5 9 L10 3" />
              </svg>
              <span style={{ color: '#4ECA8B' }}>Copied</span>
            </>
          ) : (
            <>
              <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="4" y="4" width="7" height="7" rx="1.5" />
                <path d="M8 4 V2.5 A1.5 1.5 0 0 0 6.5 1 H2.5 A1.5 1.5 0 0 0 1 2.5 V6.5 A1.5 1.5 0 0 0 2.5 8 H4" strokeLinecap="round" />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>

      {/* Code area */}
      <div className="flex-1 overflow-y-auto p-4">
        <pre className="text-[11px] font-mono leading-[1.7] whitespace-pre-wrap">
          <ColourizedConfig source={config} />
        </pre>
      </div>
    </div>
  )
}

export default PreviewPanel
