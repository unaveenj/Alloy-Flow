/**
 * ImportModal.tsx
 *
 * Full-screen modal for pasting Alloy River config and importing it as
 * canvas nodes.  Uses a live parse-as-you-type approach so the user
 * always knows what would be imported before clicking the button.
 *
 * Rendered via React Portal so it sits above the React Flow canvas.
 */

import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { useGraphStore } from '../../store/graphStore'
import { parseConfig, SUPPORTED_TYPES } from '../../parser'

/* ─── Example config (shown when user clicks "load example") ── */

const EXAMPLE = `// Paste your Alloy River config below.
// Supported block types: ${SUPPORTED_TYPES.join(', ')}

loki.write "my_loki_exporter" {
  endpoint {
    url = "http://localhost:3100/loki/api/v1/push"
  }
}
`

/* ─── Sub-components ────────────────────────────────────────── */

/** Small status chip shown in the live-parse feedback row. */
const Chip: React.FC<{
  color: 'green' | 'amber' | 'red' | 'muted'
  children: React.ReactNode
}> = ({ color, children }) => {
  const styles: Record<string, string> = {
    green: 'bg-af-green/10  border-af-green/30  text-af-green',
    amber: 'bg-af-accent/10 border-af-accent/30 text-af-accent',
    red:   'bg-af-red/10    border-af-red/30    text-af-red',
    muted: 'bg-af-elevated  border-af-border    text-af-text-3',
  }
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono ${styles[color]}`}>
      {children}
    </span>
  )
}

/* ─── Main component ────────────────────────────────────────── */

interface Props {
  onClose: () => void
}

const ImportModal: React.FC<Props> = ({ onClose }) => {
  const importNodes       = useGraphStore((s) => s.importNodes)
  const existingNodeCount = useGraphStore((s) => s.nodes.length)

  const [text, setText]   = useState('')
  const textareaRef       = useRef<HTMLTextAreaElement>(null)

  // Auto-focus the textarea when the modal opens
  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // Live parse — updates every time the textarea changes
  const parseResult = useMemo(
    () => (text.trim() ? parseConfig(text) : null),
    [text],
  )

  const canImport    = (parseResult?.nodes.length ?? 0) > 0
  const hasErrors    = (parseResult?.errors.length ?? 0) > 0
  const hasSkipped   = (parseResult?.skippedCount ?? 0) > 0

  const handleImport = useCallback(() => {
    if (!parseResult || parseResult.nodes.length === 0) return
    importNodes(parseResult.nodes)
    onClose()
  }, [parseResult, importNodes, onClose])

  // Ctrl/Cmd + Enter to import
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && canImport) {
      handleImport()
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70"
        style={{ backdropFilter: 'blur(4px)' }}
        onClick={onClose}
      />

      {/* Modal card */}
      <div className="relative z-10 w-full max-w-[640px] flex flex-col bg-af-surface border border-af-border rounded-xl shadow-2xl animate-fade-in"
        style={{ maxHeight: 'min(80vh, 640px)' }}
      >
        {/* ── Header ── */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-af-border flex-shrink-0">
          <div>
            <h2 className="font-display font-bold text-af-text text-sm tracking-tight">
              Import Alloy Config
            </h2>
            <p className="text-[11px] text-af-text-3 font-sans mt-0.5">
              Paste a River config — recognised blocks become canvas nodes
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-md text-af-text-3 hover:text-af-text hover:bg-af-elevated transition-all flex-shrink-0 ml-4"
            title="Close (Esc)"
          >
            <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M2 2 L10 10 M10 2 L2 10" />
            </svg>
          </button>
        </div>

        {/* ── Textarea ── */}
        <div className="flex-1 overflow-hidden px-6 pt-5 pb-3 flex flex-col gap-3 min-h-0">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={EXAMPLE}
            spellCheck={false}
            className="flex-1 w-full px-4 py-3 text-[11px] font-mono leading-[1.7] bg-af-elevated border border-af-border rounded-lg text-af-text-2 placeholder-af-text-3 focus:outline-none focus:border-af-border-bright resize-none transition-colors"
          />

          {/* ── Live parse feedback ── */}
          {parseResult && (
            <div className="flex flex-wrap items-center gap-1.5">
              {parseResult.nodes.length > 0 && (
                <Chip color="green">
                  <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                    <path d="M1.5 5 L4 7.5 L8.5 2.5" />
                  </svg>
                  {parseResult.nodes.length} node{parseResult.nodes.length !== 1 ? 's' : ''} ready
                </Chip>
              )}

              {hasSkipped && (
                <Chip color="amber">
                  <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M5 1L9 8.5H1L5 1Z" strokeLinejoin="round" />
                    <path d="M5 4.5V6" strokeLinecap="round" />
                  </svg>
                  {parseResult.skippedCount} block{parseResult.skippedCount !== 1 ? 's' : ''} skipped (unsupported type)
                </Chip>
              )}

              {hasErrors && parseResult.nodes.length === 0 && (
                <Chip color="red">
                  <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="5" cy="5" r="4" />
                    <path d="M5 3V5.5" strokeLinecap="round" />
                    <circle cx="5" cy="7" r="0.5" fill="currentColor" />
                  </svg>
                  Parse error
                </Chip>
              )}
            </div>
          )}

          {/* ── Error details ── */}
          {hasErrors && parseResult!.nodes.length === 0 && (
            <div className="rounded-md border border-af-red/25 bg-af-red/5 px-4 py-3">
              <pre className="text-[10px] font-mono text-af-text-2 whitespace-pre-wrap leading-relaxed">
                {parseResult!.errors.join('\n\n')}
              </pre>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-af-border flex-shrink-0">
          {/* Left: meta info */}
          <div className="flex items-center gap-3 text-[10px] font-mono text-af-text-3">
            <span>
              Supports:{' '}
              {SUPPORTED_TYPES.map((t, i) => (
                <span key={t}>
                  <span className="text-af-accent">{t}</span>
                  {i < SUPPORTED_TYPES.length - 1 && ', '}
                </span>
              ))}
            </span>
            <span className="text-af-border">|</span>
            <button
              onClick={() => setText(EXAMPLE)}
              className="text-af-blue hover:text-blue-300 underline underline-offset-2 transition-colors"
            >
              load example
            </button>
          </div>

          {/* Right: actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="h-8 px-4 rounded-md text-[11px] font-sans text-af-text-2 border border-af-border hover:border-af-border-bright hover:text-af-text bg-transparent transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={!canImport}
              title={canImport ? 'Import (⌘ Enter)' : 'Paste a supported config block first'}
              className="h-8 px-4 rounded-md text-[11px] font-sans font-semibold text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-90 active:scale-95"
              style={{ background: 'linear-gradient(135deg, #FF8C42, #FF6B1A)' }}
            >
              {canImport
                ? `Import ${parseResult!.nodes.length} node${parseResult!.nodes.length !== 1 ? 's' : ''}${existingNodeCount > 0 ? ' (replaces current)' : ''}`
                : 'Import'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default ImportModal
