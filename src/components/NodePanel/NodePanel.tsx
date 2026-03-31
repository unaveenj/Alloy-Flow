import React, { useState } from 'react'
import { NodeDefinition, NodeCategory } from '../../types'
import { NODE_DEFINITIONS } from '../../nodes'
import { useGraphStore } from '../../store/graphStore'

const CATEGORIES: { key: NodeCategory; label: string; color: string }[] = [
  { key: 'source',    label: 'Sources',    color: '#4ECA8B' },
  { key: 'transform', label: 'Transforms', color: '#FF8C42' },
  { key: 'export',    label: 'Exporters',  color: '#5B8DEF' },
  { key: 'reference', label: 'References', color: '#3DD6CD' },
]

/* ─── Node card ────────────────────────────────────────────── */
interface NodeCardProps {
  node: NodeDefinition
  onAdd: (componentType: string) => void
}

const NodeCard: React.FC<NodeCardProps> = ({ node, onAdd }) => {
  const onDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/reactflow', node.componentType)
    e.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={() => onAdd(node.componentType)}
      title={`${node.label} — drag to canvas or click to add`}
      className="group w-full flex items-start gap-2.5 px-3 py-2 rounded-md text-left cursor-grab active:cursor-grabbing hover:bg-af-elevated border border-transparent hover:border-af-border transition-all duration-150"
    >
      {/* Category color dot */}
      <div
        className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
        style={{ backgroundColor: node.color, boxShadow: `0 0 6px ${node.color}60` }}
      />

      {/* Text */}
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-mono text-af-text-2 group-hover:text-af-text transition-colors truncate leading-tight">
          {node.componentType}
        </p>
        <p className="text-[10px] text-af-text-3 truncate leading-tight mt-0.5">
          {node.description}
        </p>
      </div>

      {/* Add icon — appears on hover */}
      <svg
        className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-af-text-3 opacity-0 group-hover:opacity-80 transition-opacity"
        viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"
      >
        <path d="M7 2 v10 M2 7 h10" />
      </svg>
    </div>
  )
}

/* ─── NodePanel ────────────────────────────────────────────── */
const NodePanel: React.FC = () => {
  const [search, setSearch]       = useState('')
  const [collapsed, setCollapsed] = useState<Set<NodeCategory>>(new Set())
  const addNode = useGraphStore((s) => s.addNode)

  const toggleCategory = (cat: NodeCategory) => {
    setCollapsed((prev) => {
      const next = new Set(prev)
      next.has(cat) ? next.delete(cat) : next.add(cat)
      return next
    })
  }

  const filtered = search.trim()
    ? NODE_DEFINITIONS.filter(
        (n) =>
          n.componentType.toLowerCase().includes(search.toLowerCase()) ||
          n.description.toLowerCase().includes(search.toLowerCase()),
      )
    : null

  return (
    <aside className="w-60 flex flex-col border-r border-af-border bg-af-surface flex-shrink-0 overflow-hidden animate-slide-in-left">
      {/* Panel header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-af-border">
        <span className="font-display font-semibold text-[10px] text-af-text uppercase tracking-[0.15em]">
          Components
        </span>
        <span className="font-mono text-[10px] text-af-text-3 tabular-nums">
          {NODE_DEFINITIONS.length}
        </span>
      </div>

      {/* Search */}
      <div className="px-3 py-2.5 border-b border-af-border">
        <div className="relative">
          <svg
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-af-text-3 pointer-events-none"
            viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"
          >
            <circle cx="7" cy="7" r="5" />
            <path d="M12 12 L14 14" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="Search components…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-7 pl-7 pr-3 text-[11px] font-mono bg-af-elevated border border-af-border rounded-md text-af-text-2 placeholder-af-text-3 focus:outline-none focus:border-af-border-bright focus:text-af-text transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-af-text-3 hover:text-af-text-2 transition-colors"
            >
              <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M2 2 L10 10 M10 2 L2 10" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Component list */}
      <div className="flex-1 overflow-y-auto py-1.5">
        {filtered ? (
          /* ── Search results ── */
          <div className="px-2">
            {filtered.length === 0 ? (
              <p className="text-[11px] font-mono text-af-text-3 text-center py-6">
                No components found
              </p>
            ) : (
              filtered.map((node) => (
                <NodeCard key={node.componentType} node={node} onAdd={addNode} />
              ))
            )}
          </div>
        ) : (
          /* ── Categorised list ── */
          CATEGORIES.map((cat) => {
            const items  = NODE_DEFINITIONS.filter((n) => n.category === cat.key)
            const isOpen = !collapsed.has(cat.key)
            return (
              <div key={cat.key} className="mb-0.5">
                {/* Category header (collapsible) */}
                <button
                  onClick={() => toggleCategory(cat.key)}
                  className="w-full flex items-center justify-between px-4 py-1.5 hover:bg-af-elevated transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: cat.color, boxShadow: `0 0 5px ${cat.color}50` }}
                    />
                    <span className="font-display font-semibold text-[10px] text-af-text-2 group-hover:text-af-text uppercase tracking-[0.12em] transition-colors">
                      {cat.label}
                    </span>
                    <span className="font-mono text-[10px] text-af-text-3 tabular-nums">{items.length}</span>
                  </div>
                  <svg
                    className={`w-3 h-3 text-af-text-3 transition-transform duration-200 ${isOpen ? '' : '-rotate-90'}`}
                    viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5"
                  >
                    <path d="M2 4 L5 7 L8 4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                {/* Node cards */}
                {isOpen && (
                  <div className="px-2 pb-1">
                    {items.map((node) => (
                      <NodeCard key={node.componentType} node={node} onAdd={addNode} />
                    ))}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Footer hint */}
      <div className="px-4 py-2.5 border-t border-af-border">
        <p className="text-[10px] text-af-text-3 font-sans text-center">
          Click or drag to add a component
        </p>
      </div>
    </aside>
  )
}

export default NodePanel
