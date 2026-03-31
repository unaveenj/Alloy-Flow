/**
 * AlloyNode.tsx
 *
 * Custom React Flow node that renders every Alloy component on the canvas.
 * Features:
 *   - Category colour dot + validation error state
 *   - Selected state (amber border) + compatibility highlight/dim
 *   - Typed handles coloured by port type
 *   - "+" quick-connect button: appears on hover/select, opens a portal
 *     dropdown listing only compatible downstream components
 */

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Handle, Position, NodeProps } from 'reactflow'
import { AlloyNodeData, NodeCategory, NodeDefinition, PortType } from '../../types'
import { useGraphStore } from '../../store/graphStore'
import { getNodeDefinition, NODE_DEFINITIONS } from '../../nodes'

const CATEGORY_COLOR: Record<NodeCategory, string> = {
  source:    '#4ECA8B',
  transform: '#FF8C42',
  export:    '#5B8DEF',
  reference: '#3DD6CD',
}

const PORT_COLOR: Record<PortType, string> = {
  logs:    '#4ECA8B',
  metrics: '#FF8C42',
  traces:  '#5B8DEF',
  any:     '#3DD6CD',
}

function areCompatible(defA: NodeDefinition, defB: NodeDefinition): boolean {
  const canAtoB =
    defA.outputs.length > 0 &&
    defB.inputs.length  > 0 &&
    (defA.outputs.includes('any') || defB.inputs.includes('any') ||
     defA.outputs.some((t) => defB.inputs.includes(t)))

  const canBtoA =
    defB.outputs.length > 0 &&
    defA.inputs.length  > 0 &&
    (defB.outputs.includes('any') || defA.inputs.includes('any') ||
     defB.outputs.some((t) => defA.inputs.includes(t)))

  return canAtoB || canBtoA
}

const WarningIcon: React.FC<{ title: string }> = ({ title }) => (
  <div title={title} className="flex-shrink-0 mt-0.5">
    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none"
      stroke="#F06060" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2 L14.5 13 H1.5 Z" />
      <path d="M8 6.5 V9.5" />
      <circle cx="8" cy="11.5" r="0.6" fill="#F06060" stroke="none" />
    </svg>
  </div>
)

/* ─── Quick-connect dropdown (portal) ──────────────────────── */
interface ConnectMenuProps {
  anchorRect: DOMRect
  candidates: NodeDefinition[]
  onSelect: (componentType: string) => void
  onClose: () => void
}

const ConnectMenu: React.FC<ConnectMenuProps> = ({ anchorRect, candidates, onSelect, onClose }) => {
  const ref = useRef<HTMLDivElement>(null)

  // Close on click-outside or Escape
  useEffect(() => {
    const onKey   = (e: KeyboardEvent)  => { if (e.key === 'Escape') onClose() }
    const onMouse = (e: MouseEvent)     => {
      if (ref.current && !ref.current.contains(e.target as Element)) onClose()
    }
    document.addEventListener('keydown',   onKey)
    document.addEventListener('mousedown', onMouse)
    return () => {
      document.removeEventListener('keydown',   onKey)
      document.removeEventListener('mousedown', onMouse)
    }
  }, [onClose])

  const left = anchorRect.right + 8
  const top  = anchorRect.top

  // Keep within viewport vertically
  const maxH   = window.innerHeight - top - 16
  const flipUp = top + 280 > window.innerHeight
  const style  = flipUp
    ? { bottom: window.innerHeight - anchorRect.bottom, left }
    : { top, left }

  return createPortal(
    <div
      ref={ref}
      className="fixed z-[9999] w-52 bg-af-surface border border-af-border rounded-xl shadow-2xl overflow-hidden animate-fade-in"
      style={{ ...style, maxHeight: Math.min(maxH, 320) }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-af-border">
        <span className="text-[10px] font-mono text-af-text-3 uppercase tracking-widest">
          Connect to →
        </span>
        <button
          onClick={onClose}
          className="w-4 h-4 flex items-center justify-center rounded text-af-text-3 hover:text-af-text transition-colors"
        >
          <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M1 1 L9 9 M9 1 L1 9" />
          </svg>
        </button>
      </div>

      {/* Candidate list */}
      <div className="overflow-y-auto" style={{ maxHeight: 260 }}>
        {candidates.map((c) => (
          <button
            key={c.componentType}
            onMouseDown={(e) => { e.stopPropagation(); onSelect(c.componentType) }}
            className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-af-elevated transition-colors text-left group"
          >
            <div
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: c.color, boxShadow: `0 0 6px ${c.color}60` }}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-mono text-af-text-2 group-hover:text-af-text transition-colors truncate">
                {c.componentType}
              </p>
              <p className="text-[10px] text-af-text-3 truncate leading-tight">
                {c.description}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>,
    document.body,
  )
}

/* ─── AlloyNode ─────────────────────────────────────────────── */
const AlloyNode: React.FC<NodeProps<AlloyNodeData>> = ({ id, data, selected }) => {
  const errors          = useGraphStore(useCallback((s) => s.validationErrors.filter((e) => e.nodeId === id), [id]))
  const selectedNode    = useGraphStore((s) => s.selectedNode)
  const addConnectedNode = useGraphStore((s) => s.addConnectedNode)

  const [hovered,   setHovered]   = useState(false)
  const [showMenu,  setShowMenu]  = useState(false)
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null)
  const plusBtnRef = useRef<HTMLButtonElement>(null)

  const hasError    = errors.length > 0
  const dotColor    = CATEGORY_COLOR[data.category] ?? '#7A8AA3'
  const def         = getNodeDefinition(data.componentType)
  const hasInputs   = (def?.inputs.length  ?? 0) > 0
  const hasOutputs  = (def?.outputs.length ?? 0) > 0
  const inputColor  = def?.inputs[0]  ? PORT_COLOR[def.inputs[0]]  : '#2E3D5A'
  const outputColor = def?.outputs[0] ? PORT_COLOR[def.outputs[0]] : '#2E3D5A'
  const inputLabel  = def?.inputs[0]  ?? ''
  const outputLabel = def?.outputs[0] ?? ''
  const blockLabel  = data.blockLabel || id

  // Compatible downstream components (can receive this node's output)
  const candidates = def && hasOutputs
    ? NODE_DEFINITIONS.filter((c) => {
        if (c.componentType === data.componentType) return false
        if (c.inputs.length === 0) return false
        return (
          def.outputs.includes('any') ||
          c.inputs.includes('any') ||
          def.outputs.some((t) => c.inputs.includes(t))
        )
      })
    : []

  // ── Compatibility highlight ──────────────────────────────────
  const someOtherSelected = selectedNode !== null && selectedNode.id !== id
  let compatible: boolean | null = null
  if (someOtherSelected && def) {
    const selDef = getNodeDefinition(selectedNode.data.componentType)
    compatible = selDef ? areCompatible(def, selDef) : null
  }

  // ── Visual state ─────────────────────────────────────────────
  let borderColor = '#232D42'
  let boxShadow   = 'none'
  let opacity     = 1

  if (selected) {
    borderColor = hasError ? '#F06060' : '#FF8C42'
    boxShadow   = hasError ? '0 0 0 2px rgba(240,96,96,0.25)' : '0 0 0 2px rgba(255,140,66,0.2)'
  } else if (hasError) {
    borderColor = '#F06060'
  } else if (compatible === true) {
    const glowColor = def?.outputs[0] ? PORT_COLOR[def.outputs[0]] : def?.inputs[0] ? PORT_COLOR[def.inputs[0]] : '#4ECA8B'
    borderColor = glowColor
    boxShadow   = `0 0 0 2px ${glowColor}30, 0 0 12px ${glowColor}20`
  } else if (compatible === false) {
    opacity = 0.3
  }

  const showPlusBtn = candidates.length > 0 && (selected || hovered || showMenu)

  const handlePlusClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (plusBtnRef.current) {
      setAnchorRect(plusBtnRef.current.getBoundingClientRect())
    }
    setShowMenu((v) => !v)
  }

  const handleSelect = (componentType: string) => {
    addConnectedNode(id, componentType)
    setShowMenu(false)
  }

  return (
    <div
      className="alloy-node"
      style={{ borderColor, boxShadow, opacity, transition: 'opacity 150ms ease, border-color 150ms ease, box-shadow 150ms ease' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* ── Handles ── */}
      {hasInputs && (
        <Handle type="target" position={Position.Left} className="alloy-handle"
          title={inputLabel} style={{ background: inputColor, borderColor: inputColor }} />
      )}
      {hasOutputs && (
        <Handle type="source" position={Position.Right} className="alloy-handle"
          title={outputLabel} style={{ background: outputColor, borderColor: outputColor }} />
      )}

      {/* ── Content ── */}
      <div className="flex items-start gap-2">
        <div className="w-2 h-2 rounded-full flex-shrink-0 mt-[3px]"
          style={{ backgroundColor: dotColor, boxShadow: `0 0 5px ${dotColor}80` }} />
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-mono leading-tight truncate font-medium"
            style={{ color: hasError ? '#F06060' : '#FF8C42' }}>
            {data.componentType}
          </p>
          <p className="text-[10px] font-mono leading-tight truncate mt-0.5 text-af-text-3">
            "{blockLabel}"
          </p>
        </div>
        {hasError && <WarningIcon title={errors.map((e) => e.message).join(' · ')} />}
      </div>

      {/* ── Quick-connect "+" button ── */}
      {candidates.length > 0 && (
        <button
          ref={plusBtnRef}
          onClick={handlePlusClick}
          title="Add a connected component"
          className="absolute flex items-center justify-center rounded-full border transition-all duration-150"
          style={{
            width: 18, height: 18,
            right: -24, top: '50%', transform: 'translateY(-50%)',
            background:   showMenu ? '#FF8C42' : '#1C2333',
            borderColor:  showMenu ? '#FF8C42' : '#2E3D5A',
            color:        showMenu ? '#fff'    : '#7A8AA3',
            opacity:      showPlusBtn ? 1 : 0,
            pointerEvents: showPlusBtn ? 'auto' : 'none',
            zIndex: 10,
          }}
        >
          <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M5 1 v8 M1 5 h8" />
          </svg>
        </button>
      )}

      {/* ── Dropdown portal ── */}
      {showMenu && anchorRect && candidates.length > 0 && (
        <ConnectMenu
          anchorRect={anchorRect}
          candidates={candidates}
          onSelect={handleSelect}
          onClose={() => setShowMenu(false)}
        />
      )}
    </div>
  )
}

export default AlloyNode
