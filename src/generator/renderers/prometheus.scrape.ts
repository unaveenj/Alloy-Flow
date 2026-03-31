/**
 * Renderer for: prometheus.scrape
 *
 *   prometheus.scrape "prometheus_scrape_1" {
 *     targets    = []
 *     job_name   = "prometheus_scrape_1"
 *     forward_to = [prometheus.remote_write.prom_rw_1.receiver]
 *   }
 */

import { Node } from 'reactflow'
import { AlloyNodeData } from '../../types'
import { makeForwardToRef } from '../utils'

export function renderPrometheusScrape(
  node: Node<AlloyNodeData>,
  targets: Node<AlloyNodeData>[],
): string {
  const label     = node.data.blockLabel || node.id
  const jobName   = typeof node.data.config.job_name === 'string' && node.data.config.job_name
    ? node.data.config.job_name
    : label
  const forwardTo = targets.map(makeForwardToRef)

  const lines = [
    `prometheus.scrape "${label}" {`,
    `  job_name   = "${jobName}"`,
    `  targets    = []`,
    forwardTo.length > 0
      ? `  forward_to = [${forwardTo.join(', ')}]`
      : `  forward_to = []`,
    `}`,
  ]

  return lines.join('\n')
}
