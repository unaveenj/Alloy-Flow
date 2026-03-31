/**
 * Renderer for: loki.write
 *
 *   loki.write "loki_write_1" {
 *     endpoint {
 *       url = "http://localhost:3100/loki/api/v1/push"
 *     }
 *   }
 */

import { Node } from 'reactflow'
import { AlloyNodeData } from '../../types'

export function renderLokiWrite(node: Node<AlloyNodeData>, _targets: Node<AlloyNodeData>[]): string {
  const label = node.data.blockLabel || node.id
  const url =
    typeof node.data.config.endpoint === 'string'
      ? node.data.config.endpoint
      : 'http://localhost:3100/loki/api/v1/push'

  return [
    `loki.write "${label}" {`,
    `  endpoint {`,
    `    url = "${url}"`,
    `  }`,
    `}`,
  ].join('\n')
}
