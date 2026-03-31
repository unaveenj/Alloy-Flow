import { create } from 'zustand'
import {
  Node,
  Edge,
  NodeChange,
  EdgeChange,
  Connection,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from 'reactflow'
import { AlloyNodeData, ValidationError } from '../types'
import { getNodeDefinition } from '../nodes'
import { validateGraph } from '../validation'

interface GraphState {
  nodes: Node<AlloyNodeData>[]
  edges: Edge[]
  selectedNode: Node<AlloyNodeData> | null
  validationErrors: ValidationError[]

  // React Flow event handlers — passed directly to <ReactFlow>
  onNodesChange: (changes: NodeChange[]) => void
  onEdgesChange: (changes: EdgeChange[]) => void
  onConnect:     (connection: Connection) => void

  // App actions
  setSelectedNode:    (node: Node<AlloyNodeData> | null) => void
  addNode:            (componentType: string, position?: { x: number; y: number }) => void
  addConnectedNode:   (sourceNodeId: string, targetComponentType: string) => void
  updateNodeConfig:   (nodeId: string, config: Record<string, unknown>) => void
  importNodes:        (nodes: Node<AlloyNodeData>[]) => void
}

export const useGraphStore = create<GraphState>((set) => ({
  nodes:            [],
  edges:            [],
  selectedNode:     null,
  validationErrors: [],

  onNodesChange: (changes) =>
    set((state) => {
      const nodes = applyNodeChanges(changes, state.nodes) as Node<AlloyNodeData>[]
      // Keep selectedNode in sync; clear it if the node was deleted
      const selectedNode = nodes.find((n) => n.id === state.selectedNode?.id) ?? null
      return { nodes, selectedNode, validationErrors: validateGraph(nodes, state.edges) }
    }),

  onEdgesChange: (changes) =>
    set((state) => {
      const edges = applyEdgeChanges(changes, state.edges)
      return { edges, validationErrors: validateGraph(state.nodes, edges) }
    }),

  onConnect: (connection) =>
    set((state) => {
      const edges = addEdge(
        { ...connection, animated: true, style: { stroke: '#5B8DEF', strokeWidth: 2 } },
        state.edges,
      )
      return { edges, validationErrors: validateGraph(state.nodes, edges) }
    }),

  setSelectedNode: (node) => set({ selectedNode: node }),

  /**
   * addNode(componentType)
   * Looks up the NodeDefinition, builds a React Flow node, and appends it.
   * Nodes are laid out in a 4-column grid so they never overlap.
   */
  addNode: (componentType, position?) => {
    const def = getNodeDefinition(componentType)
    if (!def) {
      console.warn(`[AlloyFlow] No definition found for: "${componentType}"`)
      return
    }
    set((state) => {
      const index      = state.nodes.length
      const col        = index % 4
      const row        = Math.floor(index / 4)
      const sameCount  = state.nodes.filter((n) => n.data.componentType === componentType).length
      const blockLabel = `${componentType.replace(/\./g, '_')}_${sameCount + 1}`

      const newNode: Node<AlloyNodeData> = {
        id:       `${componentType}-${Date.now()}`,
        type:     'alloyNode',   // our custom node renderer (registered in Canvas)
        position: position ?? { x: 120 + col * 240, y: 80 + row * 140 },
        data: {
          label:         def.label,
          componentType: def.componentType,
          category:      def.category,
          config:        { ...def.defaultConfig },
          blockLabel,
        },
      }

      const nodes = [...state.nodes, newNode]
      return { nodes, validationErrors: validateGraph(nodes, state.edges) }
    })
  },

  /**
   * addConnectedNode(sourceNodeId, targetComponentType)
   * Adds a new node to the right of an existing node and immediately wires them
   * with an edge. Used by the "+" quick-connect button on canvas nodes.
   */
  addConnectedNode: (sourceNodeId, targetComponentType) =>
    set((state) => {
      const def = getNodeDefinition(targetComponentType)
      if (!def) return {}

      const sourceNode = state.nodes.find((n) => n.id === sourceNodeId)
      if (!sourceNode) return {}

      const sameCount  = state.nodes.filter((n) => n.data.componentType === targetComponentType).length
      const blockLabel = `${targetComponentType.replace(/\./g, '_')}_${sameCount + 1}`

      const newNode: Node<AlloyNodeData> = {
        id:       `${targetComponentType}-${Date.now()}`,
        type:     'alloyNode',
        position: { x: sourceNode.position.x + 320, y: sourceNode.position.y },
        data: {
          label:         def.label,
          componentType: def.componentType,
          category:      def.category,
          config:        { ...def.defaultConfig },
          blockLabel,
        },
      }

      // Edge color reflects the source node's primary output signal type
      const sourceDef   = getNodeDefinition(sourceNode.data.componentType)
      const outputType  = sourceDef?.outputs[0] ?? 'any'
      const edgeColors: Record<string, string> = {
        logs: '#4ECA8B', metrics: '#FF8C42', traces: '#5B8DEF', any: '#3DD6CD',
      }
      const edgeColor = edgeColors[outputType] ?? '#5B8DEF'

      const newEdge: Edge = {
        id:       `e-${sourceNodeId}-${newNode.id}`,
        source:   sourceNodeId,
        target:   newNode.id,
        animated: true,
        style:    { stroke: edgeColor, strokeWidth: 2 },
      }

      const nodes = [...state.nodes, newNode]
      const edges = [...state.edges, newEdge]
      return { nodes, edges, validationErrors: validateGraph(nodes, edges) }
    }),

  /**
   * importNodes(nodes)
   * Replaces the entire graph with nodes parsed from an imported config.
   * Edges are cleared — the user wires them up manually after import.
   */
  importNodes: (nodes) =>
    set(() => ({
      nodes,
      edges:            [],
      selectedNode:     null,
      validationErrors: validateGraph(nodes, []),
    })),

  updateNodeConfig: (nodeId, config) =>
    set((state) => {
      const nodes = state.nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, config } } : n,
      )
      // Keep selectedNode reference current
      const selectedNode =
        state.selectedNode?.id === nodeId
          ? (nodes.find((n) => n.id === nodeId) ?? null)
          : state.selectedNode
      return { nodes, selectedNode, validationErrors: validateGraph(nodes, state.edges) }
    }),
}))
