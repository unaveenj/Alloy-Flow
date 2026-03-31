/**
 * Renderer for: loki.source.file
 *
 *   loki.source.file "loki_source_file_1" {
 *     targets    = [{ "__path__" = "/var/log/app.log" }]
 *     forward_to = [loki.write.loki_write_1.receiver]
 *   }
 */

import { Node } from 'reactflow'
import { AlloyNodeData } from '../../types'
import { makeForwardToRef } from '../utils'

export function renderLokiSourceFile(
  node: Node<AlloyNodeData>,
  targets: Node<AlloyNodeData>[],
): string {
  const label     = node.data.blockLabel || node.id
  const forwardTo = targets.map(makeForwardToRef)

  const rawTargets = node.data.config.targets
  const targetsStr =
    Array.isArray(rawTargets) && rawTargets.length > 0
      ? JSON.stringify(rawTargets)
      : `[{ "__path__" = "/var/log/app.log" }]`

  const lines = [
    `loki.source.file "${label}" {`,
    `  targets    = ${targetsStr}`,
  ]

  if (forwardTo.length > 0) {
    lines.push(`  forward_to = [${forwardTo.join(', ')}]`)
  } else {
    lines.push(`  forward_to = []`)
  }

  lines.push(`}`)
  return lines.join('\n')
}
