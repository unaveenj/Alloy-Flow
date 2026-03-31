/**
 * parseConfig.ts
 *
 * Converts a raw Alloy River config string into React Flow nodes.
 *
 * Design decisions:
 *   - Simple regex + brace-counting; no full grammar parser needed for MVP.
 *   - Each supported component type has its own config extractor.
 *   - Unrecognized component types are silently counted as "skipped"
 *     (never error on them — the user may have a valid config with a mix
 *     of supported and unsupported blocks).
 *
 * Extending:
 *   1. Write a ConfigExtractor function for the new component type.
 *   2. Add one entry to CONFIG_EXTRACTORS.
 *   Nothing else needs to change.
 */

import { Node } from 'reactflow'
import { AlloyNodeData, NodeCategory } from '../types'
import { getNodeDefinition } from '../nodes'

/* ─── Public types ──────────────────────────────────────────── */

export interface ParseResult {
  nodes:        Node<AlloyNodeData>[]   // ready to drop into the Zustand store
  errors:       string[]                // per-block parse failures
  skippedCount: number                  // blocks found but not yet supported
}

/* ─── Internal intermediate type ───────────────────────────── */

interface ParsedBlock {
  componentType: string
  blockLabel:    string                 // the quoted name, e.g. "my_exporter"
  config:        Record<string, unknown>
}

/* ─── Low-level string helpers ──────────────────────────────── */

/**
 * Given the position of an opening `{`, returns everything up to
 * (but not including) its matching closing `}`.
 */
function extractBlockBody(source: string, openBracePos: number): string {
  let depth = 1
  let i     = openBracePos + 1
  while (i < source.length && depth > 0) {
    if (source[i] === '{') depth++
    if (source[i] === '}') depth--
    i++
  }
  return source.slice(openBracePos + 1, i - 1)
}

/**
 * Finds a nested `name { ... }` block inside `body` and returns its content.
 * Returns null if the block is not present.
 */
function extractNestedBlock(body: string, name: string): string | null {
  const re    = new RegExp(`\\b${name}\\s*\\{`)
  const match = re.exec(body)
  if (!match) return null
  return extractBlockBody(body, match.index + match[0].length - 1)
}

/**
 * Extracts the value from a `key = "value"` assignment.
 * Returns null if the key is not found.
 */
function extractStringValue(body: string, key: string): string | null {
  const re    = new RegExp(`\\b${key}\\s*=\\s*"([^"]*)"`)
  const match = re.exec(body)
  return match ? match[1] : null
}

/* ─── Per-component-type config extractors ──────────────────── */
//
// Add a new function + one line in CONFIG_EXTRACTORS to support
// a new Alloy component type.
//

type ConfigExtractor = (body: string) => Record<string, unknown>

function extractLokiWriteConfig(body: string): Record<string, unknown> {
  const endpointBlock = extractNestedBlock(body, 'endpoint')
  if (!endpointBlock) return {}
  const url = extractStringValue(endpointBlock, 'url')
  return { endpoint: url ?? '' }
}

function extractPrometheusRemoteWriteConfig(body: string): Record<string, unknown> {
  const endpointBlock = extractNestedBlock(body, 'endpoint')
  if (!endpointBlock) return {}
  const url = extractStringValue(endpointBlock, 'url')
  return { endpoint: url ?? '' }
}

function extractOtelcolExporterOtlpConfig(body: string): Record<string, unknown> {
  // endpoint can be at the top level: endpoint = "http://..."
  const topLevel = extractStringValue(body, 'endpoint')
  if (topLevel) return { endpoint: topLevel }

  // or nested: client { endpoint = "..." }
  const clientBlock = extractNestedBlock(body, 'client')
  if (clientBlock) {
    const url = extractStringValue(clientBlock, 'endpoint')
    return { endpoint: url ?? '' }
  }

  return {}
}

function extractPrometheusScrapeConfig(body: string): Record<string, unknown> {
  const jobName = extractStringValue(body, 'job_name')
  return { job_name: jobName ?? '', targets: [] }
}

function extractLokiSourceFileConfig(body: string): Record<string, unknown> {
  // Extract forward_to refs as raw strings (not expanded — just record presence)
  const forwardToMatch = /forward_to\s*=\s*\[([^\]]*)\]/.exec(body)
  const forwardTo = forwardToMatch ? forwardToMatch[1].trim() : ''
  return { targets: [], forward_to: forwardTo ? [forwardTo] : [] }
}

function extractLokiProcessConfig(body: string): Record<string, unknown> {
  const forwardToMatch = /forward_to\s*=\s*\[([^\]]*)\]/.exec(body)
  const forwardTo = forwardToMatch ? forwardToMatch[1].trim() : ''
  return { forward_to: forwardTo ? [forwardTo] : [], stages: [] }
}

/**
 * Registry: componentType → extractor.
 * This is the only thing you need to update when adding new support.
 */
const CONFIG_EXTRACTORS: Record<string, ConfigExtractor> = {
  'loki.write':              extractLokiWriteConfig,
  'loki.source.file':        extractLokiSourceFileConfig,
  'loki.process':            extractLokiProcessConfig,
  'prometheus.scrape':       extractPrometheusScrapeConfig,
  'prometheus.remote_write': extractPrometheusRemoteWriteConfig,
  'otelcol.exporter.otlp':  extractOtelcolExporterOtlpConfig,
}

/** Human-readable list of supported types — used in error messages. */
export const SUPPORTED_TYPES = Object.keys(CONFIG_EXTRACTORS)

/* ─── ParsedBlock → React Flow Node ────────────────────────── */

function toFlowNode(block: ParsedBlock, index: number): Node<AlloyNodeData> {
  const def      = getNodeDefinition(block.componentType)
  const category = (def?.category ?? 'export') as NodeCategory
  const col      = index % 4
  const row      = Math.floor(index / 4)

  return {
    // Use componentType + blockLabel so re-importing the same config is idempotent
    id:       `${block.componentType}-${block.blockLabel}`,
    type:     'alloyNode',
    position: { x: 120 + col * 240, y: 80 + row * 140 },
    data: {
      label:         def?.label ?? block.componentType,
      componentType: block.componentType,
      category,
      config:        { ...block.config },
      blockLabel:    block.blockLabel,
    },
  }
}

/* ─── Main parse function ───────────────────────────────────── */

// Matches top-level block headers:  componentType "label" {
const BLOCK_HEADER_RE = /([a-z][a-z0-9._]*)\s+"([^"]+)"\s*\{/g

export function parseConfig(source: string): ParseResult {
  const errors:  string[]       = []
  const blocks:  ParsedBlock[]  = []
  let   skippedCount            = 0

  // Strip line comments so they don't confuse the regex
  const cleaned = source.replace(/\/\/[^\n]*/g, '')

  // Reset the regex (it's stateful when defined at module scope)
  BLOCK_HEADER_RE.lastIndex = 0

  let match: RegExpExecArray | null
  while ((match = BLOCK_HEADER_RE.exec(cleaned)) !== null) {
    const componentType = match[1]
    const blockLabel    = match[2]
    // Position of the `{` that closes the header
    const openBracePos  = match.index + match[0].length - 1

    const extractor = CONFIG_EXTRACTORS[componentType]
    if (!extractor) {
      skippedCount++
      continue
    }

    try {
      const body   = extractBlockBody(cleaned, openBracePos)
      const config = extractor(body)
      blocks.push({ componentType, blockLabel, config })
    } catch (err) {
      errors.push(
        `Failed to parse ${componentType} "${blockLabel}": ` +
        (err instanceof Error ? err.message : String(err)),
      )
    }
  }

  // Explain why nothing was parsed when the result is empty
  if (blocks.length === 0 && errors.length === 0) {
    if (skippedCount > 0) {
      errors.push(
        `Found ${skippedCount} block${skippedCount !== 1 ? 's' : ''} but none are ` +
        `supported yet.\n\nCurrently supported: ${SUPPORTED_TYPES.join(', ')}.`,
      )
    } else {
      errors.push(
        `No component blocks found.\n\nMake sure the config contains a block like:\n\n` +
        `loki.write "my_node" {\n  endpoint {\n    url = "http://localhost:3100/loki/api/v1/push"\n  }\n}`,
      )
    }
  }

  return {
    nodes: blocks.map(toFlowNode),
    errors,
    skippedCount,
  }
}
