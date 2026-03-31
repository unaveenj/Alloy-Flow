/**
 * definitions.ts
 *
 * Master registry of every node type available in the AlloyFlow palette.
 * To add a new Alloy component:
 *   1. Create src/nodes/<component-type>.ts  (see loki.write.ts as a template)
 *   2. Import it below and add it to NODE_DEFINITIONS
 */

import { NodeDefinition } from '../types'
import lokiWrite from './loki.write'

export const NODE_DEFINITIONS: NodeDefinition[] = [
  // ── Sources ────────────────────────────────────────────────────────────────
  {
    componentType: 'prometheus.scrape',
    label: 'Prometheus Scrape',
    description: 'Scrape Prometheus metrics endpoints',
    category: 'source',
    color: '#4ECA8B',
    defaultConfig: { targets: [], job_name: '' },
    inputs:  ['any'],      // accepts discovery.Target arrays
    outputs: ['metrics'],
  },
  {
    componentType: 'loki.source.file',
    label: 'Loki Source File',
    description: 'Tail and ingest local log files',
    category: 'source',
    color: '#4ECA8B',
    defaultConfig: { targets: [], forward_to: [] },
    inputs:  [],
    outputs: ['logs'],
  },
  {
    componentType: 'otelcol.receiver.otlp',
    label: 'OTLP Receiver',
    description: 'Receive OTLP traces, metrics, and logs',
    category: 'source',
    color: '#4ECA8B',
    defaultConfig: { grpc: {}, http: {} },
    inputs:  [],
    outputs: ['any'],
  },
  {
    componentType: 'discovery.kubernetes',
    label: 'Kubernetes Discovery',
    description: 'Discover Kubernetes resources for scraping',
    category: 'source',
    color: '#4ECA8B',
    defaultConfig: { role: 'pod' },
    inputs:  [],
    outputs: ['any'],
  },

  // ── Transforms ─────────────────────────────────────────────────────────────
  {
    componentType: 'loki.process',
    label: 'Loki Process',
    description: 'Process and relabel log entries',
    category: 'transform',
    color: '#FF8C42',
    defaultConfig: { forward_to: [], stages: [] },
    inputs:  ['logs'],
    outputs: ['logs'],
  },
  {
    componentType: 'prometheus.relabel',
    label: 'Prometheus Relabel',
    description: 'Relabel and filter metric series',
    category: 'transform',
    color: '#FF8C42',
    defaultConfig: { forward_to: [], rules: [] },
    inputs:  ['metrics'],
    outputs: ['metrics'],
  },
  {
    componentType: 'otelcol.processor.batch',
    label: 'OTLP Batch Processor',
    description: 'Batch telemetry data before forwarding',
    category: 'transform',
    color: '#FF8C42',
    defaultConfig: { timeout: '200ms' },
    inputs:  ['any'],
    outputs: ['any'],
  },

  // ── Exporters ──────────────────────────────────────────────────────────────
  lokiWrite,   // imported from its own file — the template for all future nodes
  {
    componentType: 'prometheus.remote_write',
    label: 'Prometheus Remote Write',
    description: 'Write metrics via Prometheus remote write protocol',
    category: 'export',
    color: '#5B8DEF',
    defaultConfig: { endpoint: 'http://localhost:9090/api/v1/write' },
    inputs:  ['metrics'],
    outputs: [],
  },
  {
    componentType: 'otelcol.exporter.otlp',
    label: 'OTLP Exporter',
    description: 'Export OTLP data to any compatible endpoint',
    category: 'export',
    color: '#5B8DEF',
    defaultConfig: { client: { endpoint: '' } },
    inputs:  ['any'],
    outputs: [],
  },

  // ── References ─────────────────────────────────────────────────────────────
  {
    componentType: 'remote.kubernetes.secret',
    label: 'Kubernetes Secret',
    description: 'Reference a secret stored in Kubernetes',
    category: 'reference',
    color: '#3DD6CD',
    defaultConfig: { namespace: '', name: '', key: '' },
    inputs:  [],
    outputs: ['any'],
  },
  {
    componentType: 'local.file',
    label: 'Local File',
    description: 'Read content from a local file path',
    category: 'reference',
    color: '#3DD6CD',
    defaultConfig: { filename: '', is_secret: false },
    inputs:  [],
    outputs: ['any'],
  },
]

/** Look up a single definition by its componentType. */
export function getNodeDefinition(componentType: string): NodeDefinition | undefined {
  return NODE_DEFINITIONS.find((d) => d.componentType === componentType)
}
