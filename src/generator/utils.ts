import { Node } from 'reactflow'
import { AlloyNodeData } from '../types'

/**
 * Returns the River reference used in `forward_to` arrays, e.g.
 *   loki.write.loki_write_1.receiver
 *
 * Falls back to the node id if blockLabel is missing (e.g. pre-Stage 6 imports).
 */
export function makeForwardToRef(node: Node<AlloyNodeData>): string {
  const label = node.data.blockLabel || node.id
  return `${node.data.componentType}.${label}.receiver`
}
