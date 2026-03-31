// Signal type carried on a port — used to enforce compatible wiring
export type PortType = 'logs' | 'metrics' | 'traces' | 'any'

// Data stored inside every React Flow node
export interface AlloyNodeData {
  label: string
  componentType: string
  category: NodeCategory
  config: Record<string, unknown>
  blockLabel: string   // River block identifier, e.g. "loki_write_1"
}

export type NodeCategory = 'source' | 'transform' | 'export' | 'reference'

// Blueprint that describes what a node type IS (used in the sidebar palette)
export interface NodeDefinition {
  componentType: string                    // Alloy component type, e.g. "loki.write"
  label: string                            // Human-readable name shown on the node
  description: string                      // One-liner for the sidebar tooltip
  category: NodeCategory                   // Which group it belongs to
  color: string                            // Accent color used in the UI
  defaultConfig: Record<string, unknown>   // Placeholder config — filled by the config form
  inputs:  PortType[]                      // Accepted signal types on the target handle
  outputs: PortType[]                      // Emitted signal types on the source handle
}

// A single validation problem attached to a specific node
export interface ValidationError {
  nodeId: string              // which node
  field?: string              // which config field (undefined = node-level error)
  message: string             // human-readable problem description
  type: 'missing_field' | 'not_connected' | 'invalid_value'
}

export type PanelTab = 'config' | 'preview'
