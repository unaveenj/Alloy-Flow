/**
 * BottomPanel.tsx
 *
 * Collapsible pane below the canvas showing the live-generated Alloy River
 * config with syntax highlighting, a copy button, and a download button.
 */

import React, { useMemo, useState, useCallback } from 'react'
import { useGraphStore } from '../../store/graphStore'
import { generateConfig } from '../../generator'

/* ─── Syntax colouriser ─────────────────────────────────────────────────── */

function ColourLine({ line, isLast }: { line: string; isLast: boolean }) {
  const nl = isLast ? '' : '\n'

  if (line.trimStart().startsWith('//')) {
    return <span style={{ color: '#3D4F66' }}>{line}{nl}</span>
  }

  // Component header: `loki.write "label" {`
  const compMatch = line.match(/^([a-z][a-z0-9._]*)(\s+"[^"]*")\s+\{/)
  if (compMatch) {
    const rest = line.slice(compMatch[0].length)
    return (
      <span>
        <span style={{ color: '#FF8C42', fontWeight: 500 }}>{compMatch[1]}</span>
        <span style={{ color: '#4ECA8B' }}>{compMatch[2]}</span>
        {' {'}{rest}{nl}
      </span>
    )
  }

  // Plain block opener: `endpoint {`
  const blockMatch = line.match(/^(\s*)([a-z_]\w*)\s+\{$/)
  if (blockMatch) {
    return (
      <span>
        {blockMatch[1]}
        <span style={{ color: '#7A8AA3' }}>{blockMatch[2]}</span>
        {' {'}{nl}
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

  // key = non-string value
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

/* ─── BottomPanel ───────────────────────────────────────────── */

const PANEL_OPEN_HEIGHT  = 224
const PANEL_CLOSED_HEIGHT = 37

const BottomPanel: React.FC = () => {
  const [isOpen, setIsOpen]   = useState(true)
  const [copied, setCopied]   = useState(false)
  const { nodes, edges }      = useGraphStore()

  const config = useMemo(() => generateConfig(nodes, edges), [nodes, edges])

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(config)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }, [config])

  const handleDownload = useCallback(() => {
    const blob = new Blob([config], { type: 'text/plain' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = 'pipeline.alloy'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [config])

  const isEmpty = nodes.length === 0

  return (
    <div
      className="flex-shrink-0 flex flex-col border-t border-af-border bg-af-surface transition-all duration-200 overflow-hidden"
      style={{ height: isOpen ? PANEL_OPEN_HEIGHT : PANEL_CLOSED_HEIGHT }}
    >
      {/* ── Toolbar ── */}
      <div className="flex items-center justify-between px-4 flex-shrink-0 border-b border-af-border"
        style={{ height: PANEL_CLOSED_HEIGHT }}>

        {/* Left: toggle + file label */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsOpen((o) => !o)}
            className="text-af-text-3 hover:text-af-text-2 transition-colors"
            title={isOpen ? 'Collapse preview' : 'Expand preview'}
          >
            <svg
              viewBox="0 0 10 10"
              className={`w-3 h-3 transition-transform duration-200 ${isOpen ? '' : 'rotate-180'}`}
              fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
            >
              <path d="M2 3.5 L5 6.5 L8 3.5" />
            </svg>
          </button>

          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-sm bg-af-accent opacity-70" />
            <span className="text-[10px] font-mono text-af-text-3">alloy.river</span>
          </div>

          {nodes.length > 0 && (
            <span className="text-[9px] font-mono text-af-text-3 opacity-50">
              {nodes.length} block{nodes.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Right: copy + download */}
        <div className="flex items-center gap-1">
          {/* Copy */}
          <button
            onClick={handleCopy}
            disabled={isEmpty}
            title="Copy config to clipboard"
            className="flex items-center gap-1 h-6 px-2 rounded text-[10px] font-sans text-af-text-3 hover:text-af-text-2 hover:bg-af-elevated disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            {copied ? (
              <>
                <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" fill="none" stroke="#4ECA8B" strokeWidth="2" strokeLinecap="round">
                  <path d="M1.5 5 L4 7.5 L8.5 2.5" />
                </svg>
                <span style={{ color: '#4ECA8B' }}>Copied</span>
              </>
            ) : (
              <>
                <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3.5" y="3.5" width="5.5" height="5.5" rx="1" />
                  <path d="M6.5 3.5V2A1 1 0 005.5 1H2A1 1 0 001 2V5.5A1 1 0 002 6.5H3.5" strokeLinecap="round" />
                </svg>
                Copy
              </>
            )}
          </button>

          <div className="w-px h-3.5 bg-af-border mx-0.5" />

          {/* Download */}
          <button
            onClick={handleDownload}
            disabled={isEmpty}
            title="Download as .alloy file"
            className="flex items-center gap-1 h-6 px-2 rounded text-[10px] font-sans text-af-text-3 hover:text-af-text-2 hover:bg-af-elevated disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M5 1 V6.5 M3 5 L5 7 L7 5" />
              <path d="M1.5 8.5 H8.5" />
            </svg>
            Download .alloy
          </button>
        </div>
      </div>

      {/* ── Code view ── */}
      {isOpen && (
        <div className="flex-1 overflow-y-auto px-5 py-3">
          <pre className="text-[11px] font-mono leading-[1.75] whitespace-pre-wrap">
            <ColourizedConfig source={config} />
          </pre>
        </div>
      )}
    </div>
  )
}

export default BottomPanel
