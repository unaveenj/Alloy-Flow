import React, { useCallback } from 'react'
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Node,
  NodeTypes,
  Connection,
  ReactFlowProvider,
  useReactFlow,
} from 'reactflow'
import { useGraphStore } from '../../store/graphStore'
import { AlloyNodeData } from '../../types'
import { getNodeDefinition } from '../../nodes'
import AlloyNode from '../nodes/AlloyNode'

/* ─── Node type registry ───────────────────────────────────────────────────
 * Defined outside the component so React Flow doesn't recreate it on render.
 * ───────────────────────────────────────────────────────────────────────── */
const nodeTypes: NodeTypes = {
  alloyNode: AlloyNode,
}

/* ─── Empty state ──────────────────────────────────────────── */
const EmptyState: React.FC = () => (
  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none animate-fade-in">
    <div className="flex flex-col items-center gap-6">

      <svg width="260" height="88" viewBox="0 0 260 88" fill="none" aria-hidden="true">
        {/* Source node */}
        <rect x="8" y="24" width="64" height="40" rx="7" fill="#161B27" stroke="#2E3D5A" strokeWidth="1.5" />
        <circle cx="24" cy="40" r="6" fill="#4ECA8B" fillOpacity="0.5" />
        <circle cx="24" cy="40" r="3" fill="#4ECA8B" fillOpacity="0.8" />
        <rect x="35" y="36" width="28" height="3" rx="1.5" fill="#2E3D5A" />
        <rect x="35" y="43" width="20" height="2.5" rx="1.25" fill="#1C2333" />
        <text x="36" y="59" fill="#3D4F66" fontSize="8" fontFamily="Fira Code">source</text>

        <line className="flow-line" x1="72" y1="44" x2="96" y2="44" stroke="#2E3D5A" strokeWidth="1.5" />
        <polygon points="94,41 100,44 94,47" fill="#2E3D5A" />

        {/* Transform node */}
        <rect x="100" y="18" width="60" height="52" rx="7" fill="#1C2333" stroke="#FF8C42" strokeWidth="1.5" strokeOpacity="0.7" />
        <circle cx="116" cy="40" r="6" fill="#FF8C42" fillOpacity="0.35" />
        <circle cx="116" cy="40" r="3" fill="#FF8C42" fillOpacity="0.7" />
        <rect x="127" y="36" width="24" height="3" rx="1.5" fill="#FF8C42" fillOpacity="0.35" />
        <rect x="127" y="43" width="16" height="2.5" rx="1.25" fill="#FF8C42" fillOpacity="0.2" />
        <text x="128" y="62" fill="#FF8C42" fontSize="8" fontFamily="Fira Code" fillOpacity="0.5">transform</text>

        <line className="flow-line-delayed" x1="160" y1="44" x2="184" y2="44" stroke="#2E3D5A" strokeWidth="1.5" />
        <polygon points="182,41 188,44 182,47" fill="#2E3D5A" />

        {/* Export node */}
        <rect x="188" y="24" width="64" height="40" rx="7" fill="#161B27" stroke="#5B8DEF" strokeWidth="1.5" strokeOpacity="0.6" />
        <circle cx="204" cy="40" r="6" fill="#5B8DEF" fillOpacity="0.35" />
        <circle cx="204" cy="40" r="3" fill="#5B8DEF" fillOpacity="0.7" />
        <rect x="215" y="36" width="28" height="3" rx="1.5" fill="#2E3D5A" />
        <rect x="215" y="43" width="20" height="2.5" rx="1.25" fill="#1C2333" />
        <text x="216" y="59" fill="#3D4F66" fontSize="8" fontFamily="Fira Code">export</text>
      </svg>

      <div className="text-center space-y-1.5">
        <p className="text-af-text-2 text-sm font-sans font-medium tracking-wide">
          Your canvas is empty
        </p>
        <p className="text-af-text-3 text-xs font-sans">
          Drag a component from the left panel or click to add
        </p>
      </div>

      <div className="flex items-center gap-1.5 text-[11px] font-mono text-af-text-3">
        <kbd className="px-1.5 py-0.5 rounded border border-af-border bg-af-elevated">scroll</kbd>
        <span>to zoom ·</span>
        <kbd className="px-1.5 py-0.5 rounded border border-af-border bg-af-elevated">drag</kbd>
        <span>to pan</span>
      </div>
    </div>
  </div>
)

/* ─── Inner canvas — must be a child of ReactFlowProvider ──── */
const CanvasInner: React.FC = () => {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNode,
    addNode,
  } = useGraphStore()

  const { screenToFlowPosition } = useReactFlow()

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node<AlloyNodeData>) => setSelectedNode(node),
    [setSelectedNode],
  )

  const onPaneClick = useCallback(
    () => setSelectedNode(null),
    [setSelectedNode],
  )

  // Enforce typed wiring: only allow connections between compatible port types
  const isValidConnection = useCallback(
    (connection: Connection) => {
      const sourceNode = nodes.find((n) => n.id === connection.source)
      const targetNode = nodes.find((n) => n.id === connection.target)
      if (!sourceNode || !targetNode) return false

      const sourceDef = getNodeDefinition(sourceNode.data.componentType)
      const targetDef = getNodeDefinition(targetNode.data.componentType)

      if (!sourceDef || !targetDef) return true

      if (sourceDef.outputs.length === 0) return false
      if (targetDef.inputs.length  === 0) return false

      if (sourceDef.outputs.includes('any') || targetDef.inputs.includes('any')) return true

      return sourceDef.outputs.some((t) => targetDef.inputs.includes(t))
    },
    [nodes],
  )

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const componentType = e.dataTransfer.getData('application/reactflow')
      if (!componentType) return
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY })
      addNode(componentType, position)
    },
    [screenToFlowPosition, addNode],
  )

  return (
    <div
      className="relative w-full h-full"
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        isValidConnection={isValidConnection}
        minZoom={0.15}
        maxZoom={4}
        deleteKeyCode="Delete"
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} color="#1C2B42" />
        <Controls position="bottom-left" showInteractive={false} />
        <MiniMap
          position="bottom-right"
          nodeColor="#232D42"
          maskColor="rgba(11,14,21,0.8)"
          style={{ width: 148, height: 96 }}
        />
      </ReactFlow>

      {nodes.length === 0 && <EmptyState />}
    </div>
  )
}

/* ─── Canvas — wraps with provider so useReactFlow works ───── */
const Canvas: React.FC = () => (
  <ReactFlowProvider>
    <CanvasInner />
  </ReactFlowProvider>
)

export default Canvas
