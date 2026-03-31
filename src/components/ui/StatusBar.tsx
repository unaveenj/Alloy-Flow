import React from 'react'
import { useGraphStore } from '../../store/graphStore'

const StatusBar: React.FC = () => {
  const { nodes, edges } = useGraphStore()

  return (
    <div className="h-7 flex items-center justify-between px-5 border-t border-af-border bg-af-surface flex-shrink-0 select-none">
      {/* Left: status */}
      <div className="flex items-center gap-4 text-[11px] font-mono">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-af-green animate-pulse-dot" />
          <span className="text-af-text-2">Ready</span>
        </div>
        <span className="text-af-text-3">
          {nodes.length} <span className="text-af-text-3 opacity-60">nodes</span>
        </span>
        <span className="text-af-text-3">
          {edges.length} <span className="text-af-text-3 opacity-60">edges</span>
        </span>
      </div>

      {/* Right: meta */}
      <div className="flex items-center gap-3 text-[11px] font-mono text-af-text-3">
        <span>Alloy River</span>
        <span className="opacity-30">|</span>
        <span>AlloyFlow v0.1.0</span>
      </div>
    </div>
  )
}

export default StatusBar
