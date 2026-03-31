import React from 'react'
import { useGraphStore } from '../../store/graphStore'
import NodeConfigForm from './NodeConfigForm'

/* ─── Validation summary ───────────────────────────────────── */
const ValidationSummary: React.FC<{ nodeId: string }> = ({ nodeId }) => {
  const errors = useGraphStore((s) => s.validationErrors.filter((e) => e.nodeId === nodeId))
  if (errors.length === 0) return null

  return (
    <div className="mx-4 mt-3 mb-1 rounded-md border border-af-red/30 bg-af-red/5 px-3 py-2.5">
      <p className="text-[9px] font-display font-semibold uppercase tracking-[0.15em] text-af-red mb-1.5">
        {errors.length} issue{errors.length !== 1 ? 's' : ''}
      </p>
      <ul className="space-y-0.5">
        {errors.map((err, i) => (
          <li key={i} className="flex items-start gap-1.5 text-[10px] text-af-text-2 font-sans">
            <span className="text-af-red mt-px">·</span>
            {err.message}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ─── Empty state ──────────────────────────────────────────── */
const NoSelection: React.FC = () => (
  <div className="flex-1 flex flex-col items-center justify-center gap-3 opacity-40 select-none">
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="32" height="32" rx="8" fill="#1C2333" stroke="#2E3D5A" strokeWidth="1.5" />
      <circle cx="20" cy="16" r="4.5" stroke="#3D4F66" strokeWidth="1.5" />
      <path d="M11 34c0-5 4-9 9-9s9 4 9 9" stroke="#3D4F66" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
    <div className="text-center space-y-1">
      <p className="text-xs text-af-text-2 font-sans">No node selected</p>
      <p className="text-[10px] text-af-text-3 font-sans">Click a node to edit its config</p>
    </div>
  </div>
)

/* ─── ConfigPanel ──────────────────────────────────────────── */
const ConfigPanel: React.FC = () => {
  const selectedNode = useGraphStore((s) => s.selectedNode)

  return (
    <aside className="w-72 flex flex-col border-l border-af-border bg-af-surface flex-shrink-0 overflow-hidden animate-slide-in-right">
      {/* Header */}
      <div className="px-4 h-10 flex items-center border-b border-af-border flex-shrink-0">
        <span className="text-[10px] font-display font-semibold uppercase tracking-[0.15em] text-af-text">
          Config
        </span>
      </div>

      {/* Content */}
      {selectedNode ? (
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Node identity card */}
          <div className="mx-4 mt-4 rounded-md border border-af-border bg-af-elevated px-3 py-3 space-y-2.5 flex-shrink-0">
            <div>
              <p className="text-[9px] font-display uppercase tracking-[0.15em] text-af-text-3 mb-0.5">
                Component
              </p>
              <p className="text-[11px] font-mono text-af-accent">{selectedNode.data.componentType}</p>
            </div>
            <div className="h-px bg-af-border" />
            <div>
              <p className="text-[9px] font-display uppercase tracking-[0.15em] text-af-text-3 mb-0.5">
                Node ID
              </p>
              <p className="text-[10px] font-mono text-af-text-2 break-all leading-relaxed">
                {selectedNode.id}
              </p>
            </div>
          </div>

          {/* Validation errors */}
          <ValidationSummary nodeId={selectedNode.id} />

          {/* Divider */}
          <div className="mx-4 mt-4 mb-0 flex items-center gap-2">
            <p className="text-[9px] font-display uppercase tracking-[0.15em] text-af-text-3 whitespace-nowrap">
              Fields
            </p>
            <div className="h-px flex-1 bg-af-border" />
          </div>

          {/* Form */}
          <NodeConfigForm
            nodeId={selectedNode.id}
            componentType={selectedNode.data.componentType}
          />
        </div>
      ) : (
        <NoSelection />
      )}
    </aside>
  )
}

export default ConfigPanel
