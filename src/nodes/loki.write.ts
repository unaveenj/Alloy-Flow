import { NodeDefinition } from '../types'

/**
 * loki.write
 * Forwards log entries to a Loki push API endpoint.
 * https://grafana.com/docs/alloy/latest/reference/components/loki/loki.write/
 */
const lokiWrite: NodeDefinition = {
  componentType: 'loki.write',
  label: 'Loki Write',
  description: 'Forward logs to a Loki instance',
  category: 'export',
  color: '#5B8DEF',
  defaultConfig: {
    endpoint: 'http://localhost:3100/loki/api/v1/push',
  },
  inputs:  ['logs'],
  outputs: [],
}

export default lokiWrite
