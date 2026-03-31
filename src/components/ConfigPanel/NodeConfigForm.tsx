/**
 * NodeConfigForm.tsx
 *
 * Renders an editable form for the selected node's config.
 * - Fields are defined per-component-type in src/validation/fieldDefinitions.ts
 * - Uses React Hook Form; watches every change and writes it to the Zustand store
 * - Validation errors from the store are shown inline below each field
 */

import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useGraphStore } from '../../store/graphStore'
import { FIELD_DEFINITIONS } from '../../validation'

interface Props {
  nodeId:        string
  componentType: string
}

const NodeConfigForm: React.FC<Props> = ({ nodeId, componentType }) => {
  const updateNodeConfig   = useGraphStore((s) => s.updateNodeConfig)
  const validationErrors   = useGraphStore((s) => s.validationErrors.filter((e) => e.nodeId === nodeId))
  const currentConfig      = useGraphStore((s) => s.selectedNode?.data.config ?? {})
  const fields             = FIELD_DEFINITIONS[componentType] ?? []

  const { register, watch, reset } = useForm<Record<string, unknown>>({
    defaultValues: currentConfig,
  })

  // Reset form values whenever the selected node changes
  useEffect(() => {
    reset(currentConfig)
  }, [nodeId]) // eslint-disable-line react-hooks/exhaustive-deps

  // Push every keystroke into the store so the generator stays live
  useEffect(() => {
    const sub = watch((values) => {
      updateNodeConfig(nodeId, values as Record<string, unknown>)
    })
    return () => sub.unsubscribe()
  }, [watch, nodeId, updateNodeConfig])

  if (fields.length === 0) {
    return (
      <div className="px-4 py-4">
        <p className="text-[11px] text-af-text-3 font-sans italic">
          No configurable fields for{' '}
          <span className="font-mono not-italic text-af-text-2">{componentType}</span> yet.
        </p>
      </div>
    )
  }

  return (
    <form className="px-4 py-4 space-y-4" onSubmit={(e) => e.preventDefault()}>
      {fields.map((field) => {
        const fieldError = validationErrors.find((e) => e.field === field.key)
        const isError    = Boolean(fieldError)

        return (
          <div key={field.key} className="space-y-1.5">
            {/* Label */}
            <label className="flex items-center gap-1 text-[10px] font-display font-semibold uppercase tracking-[0.12em] text-af-text-3">
              {field.label}
              {field.required && (
                <span className="text-af-red" title="Required">*</span>
              )}
            </label>

            {/* Input */}
            <input
              {...register(field.key)}
              type={field.type}
              placeholder={field.placeholder}
              className={[
                'w-full h-8 px-3 text-[11px] font-mono rounded-md border bg-af-elevated',
                'text-af-text placeholder-af-text-3',
                'focus:outline-none transition-colors duration-150',
                isError
                  ? 'border-af-red/60 focus:border-af-red'
                  : 'border-af-border focus:border-af-border-bright',
              ].join(' ')}
            />

            {/* Inline error */}
            {isError && (
              <p className="text-[10px] text-af-red font-sans flex items-center gap-1">
                <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="5" cy="5" r="4" />
                  <path d="M5 3.5V5.5" strokeLinecap="round" />
                  <circle cx="5" cy="7" r="0.4" fill="currentColor" />
                </svg>
                {fieldError!.message}
              </p>
            )}
          </div>
        )
      })}
    </form>
  )
}

export default NodeConfigForm
