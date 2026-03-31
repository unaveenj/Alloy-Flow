/**
 * fieldDefinitions.ts
 *
 * Declares which form fields the Config panel should render for each
 * Alloy component type.  Keep this in sync with REQUIRED_FIELDS in
 * validateGraph.ts and the renderer in src/generator/renderers/.
 *
 * Extending:
 *   Add an entry keyed by componentType.  Each entry is an ordered list
 *   of fields that will be rendered as inputs in the right-side Config panel.
 */

export interface FieldDefinition {
  key:          string                   // matches the key in node.data.config
  label:        string                   // shown above the input
  type:         'text' | 'number'        // HTML input type (url rendered as text to avoid browser quirks)
  required:     boolean
  placeholder?: string
}

export const FIELD_DEFINITIONS: Record<string, FieldDefinition[]> = {
  'loki.write': [
    {
      key:         'endpoint',
      label:       'Endpoint URL',
      type:        'text',
      required:    true,
      placeholder: 'http://localhost:3100/loki/api/v1/push',
    },
  ],

  'prometheus.remote_write': [
    {
      key:         'endpoint',
      label:       'Remote Write URL',
      type:        'text',
      required:    true,
      placeholder: 'http://localhost:9090/api/v1/write',
    },
  ],

  'otelcol.exporter.otlp': [
    {
      key:         'endpoint',
      label:       'OTLP Endpoint',
      type:        'text',
      required:    true,
      placeholder: 'http://localhost:4317',
    },
  ],

  'prometheus.scrape': [
    {
      key:         'job_name',
      label:       'Job Name',
      type:        'text',
      required:    true,
      placeholder: 'my-metrics-job',
    },
  ],

  'loki.source.file': [
    {
      key:         'targets',
      label:       'File Paths (comma-separated)',
      type:        'text',
      required:    false,
      placeholder: '/var/log/app.log, /var/log/syslog',
    },
  ],

  'discovery.kubernetes': [
    {
      key:         'role',
      label:       'Role',
      type:        'text',
      required:    false,
      placeholder: 'pod',
    },
  ],
}
