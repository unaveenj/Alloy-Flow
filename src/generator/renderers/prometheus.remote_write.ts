/**
 * Renderer for: prometheus.remote_write
 *
 *   prometheus.remote_write "prometheus_remote_write_1" {
 *     endpoint {
 *       url = "http://localhost:9090/api/v1/write"
 *     }
 *   }
 */

import { Node } from 'reactflow'
import { AlloyNodeData } from '../../types'

export function renderPrometheusRemoteWrite(
  node: Node<AlloyNodeData>,
  _targets: Node<AlloyNodeData>[],
): string {
  const label = node.data.blockLabel || node.id
  const url =
    typeof node.data.config.endpoint === 'string'
      ? node.data.config.endpoint
      : 'http://localhost:9090/api/v1/write'

  return [
    `prometheus.remote_write "${label}" {`,
    `  endpoint {`,
    `    url = "${url}"`,
    `  }`,
    `}`,
  ].join('\n')
}
