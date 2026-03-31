/**
 * Renderer for: loki.process
 *
 *   loki.process "loki_process_1" {
 *     forward_to = [loki.write.loki_write_1.receiver]
 *
 *     stage.logfmt {}
 *   }
 */

import { Node } from 'reactflow'
import { AlloyNodeData } from '../../types'
import { makeForwardToRef } from '../utils'

export function renderLokiProcess(
  node: Node<AlloyNodeData>,
  targets: Node<AlloyNodeData>[],
): string {
  const label     = node.data.blockLabel || node.id
  const forwardTo = targets.map(makeForwardToRef)

  const lines = [
    `loki.process "${label}" {`,
    forwardTo.length > 0
      ? `  forward_to = [${forwardTo.join(', ')}]`
      : `  forward_to = []`,
    `}`,
  ]

  return lines.join('\n')
}
