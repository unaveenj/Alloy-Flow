/**
 * validateGraph.ts
 *
 * Runs all validation checks over the current graph and returns a flat list
 * of errors.  Called on every graph mutation so the UI stays in sync.
 *
 * Extending:
 *   - Add required fields for new component types in REQUIRED_FIELDS.
 *   - Add new check functions below and call them in validateGraph().
 */

import { Node, Edge } from 'reactflow'
import { AlloyNodeData, ValidationError } from '../types'

// Which config fields must be non-empty for each component type.
// Add more entries as you add renderers in src/generator/renderers/.
const REQUIRED_FIELDS: Record<string, string[]> = {
  'loki.write':              ['endpoint'],
  'prometheus.remote_write': ['endpoint'],
  'otelcol.exporter.otlp':  ['endpoint'],
  'prometheus.scrape':       ['job_name'],
}

/** Check 1 — required config fields must be filled in. */
function checkRequiredFields(node: Node<AlloyNodeData>): ValidationError[] {
  const required = REQUIRED_FIELDS[node.data.componentType] ?? []
  return required
    .filter((field) => {
      const value = node.data.config[field]
      return value === undefined || value === null || String(value).trim() === ''
    })
    .map((field) => ({
      nodeId:  node.id,
      field,
      message: `"${field}" is required`,
      type:    'missing_field' as const,
    }))
}

/** Check 2 — every node must participate in at least one edge (when 2+ nodes exist). */
function checkConnectivity(
  node: Node<AlloyNodeData>,
  connectedIds: Set<string>,
  totalNodes: number,
): ValidationError[] {
  if (totalNodes < 2) return []
  if (connectedIds.has(node.id)) return []
  return [{
    nodeId:  node.id,
    message: 'Node is not connected to the pipeline',
    type:    'not_connected',
  }]
}

export function validateGraph(
  nodes: Node<AlloyNodeData>[],
  edges: Edge[],
): ValidationError[] {
  const connectedIds = new Set<string>()
  for (const edge of edges) {
    connectedIds.add(edge.source)
    connectedIds.add(edge.target)
  }

  return nodes.flatMap((node) => [
    ...checkRequiredFields(node),
    ...checkConnectivity(node, connectedIds, nodes.length),
  ])
}
