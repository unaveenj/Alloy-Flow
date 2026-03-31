/**
 * renderers/index.ts
 *
 * Registry that maps every supported Alloy component type to a renderer
 * function.  To support a new component:
 *   1. Create src/generator/renderers/<component-type>.ts
 *   2. Import it here and add one line to RENDERERS
 */

import { Node } from 'reactflow'
import { AlloyNodeData } from '../../types'

/** A renderer takes a node + its wired downstream targets, returns a River config block. */
export type NodeRenderer = (node: Node<AlloyNodeData>, targets: Node<AlloyNodeData>[]) => string

import { renderLokiWrite }             from './loki.write'
import { renderLokiSourceFile }        from './loki.source.file'
import { renderLokiProcess }           from './loki.process'
import { renderPrometheusScrape }      from './prometheus.scrape'
import { renderPrometheusRemoteWrite } from './prometheus.remote_write'

export const RENDERERS: Record<string, NodeRenderer> = {
  'loki.write':              renderLokiWrite,
  'loki.source.file':        renderLokiSourceFile,
  'loki.process':            renderLokiProcess,
  'prometheus.scrape':       renderPrometheusScrape,
  'prometheus.remote_write': renderPrometheusRemoteWrite,
}
