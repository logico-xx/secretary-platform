'use client'

import React, {
  useId,
  forwardRef,
  useEffect,
  useRef,
  useImperativeHandle,
} from 'react'
import { cn } from '@/lib/utils'

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
  maxLength?: number
  rows?: number
  autoResize?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      hint,
      maxLength,
      rows = 4,
      autoResize = false,
      className,
      id,
      value,
      onChange,
      ...props
    },
    forwardedRef,
  ) => {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const descId = `${inputId}-desc`
    const hasDesc = !!(error || hint)
    const internalRef = useRef<HTMLTextAreaElement>(null)

    useImperativeHandle(forwardedRef, () => internalRef.current!, [])

    const currentLength =
      typeof value === 'string'
        ? value.length
        : typeof props.defaultValue === 'string'
          ? props.defaultValue.length
          : 0

    useEffect(() => {
      if (!autoResize) return
      const el = internalRef.current
      if (!el) return
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight}px`
    }, [value, autoResize])

    const counterColor =
      maxLength === undefined
        ? ''
        : currentLength >= maxLength
          ? 'text-destructive'
          : currentLength >= maxLength * 0.9
            ? 'text-warning'
            : 'text-foreground-tertiary'

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-foreground-secondary"
          >
            {label}
          </label>
        )}
        <textarea
          ref={internalRef}
          id={inputId}
          rows={rows}
          maxLength={maxLength}
          aria-describedby={hasDesc ? descId : undefined}
          aria-invalid={!!error}
          value={value}
          onChange={onChange}
          className={cn(
            'w-full bg-surface border border-border rounded text-sm text-foreground',
            'placeholder:text-foreground-tertiary px-3.5 py-2.5 resize-none',
            'transition-colors duration-150',
            'focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-primary/60',
            'hover:border-border-subtle',
            error &&
              'border-destructive/60 focus:ring-destructive/30 focus:border-destructive/60',
            className,
          )}
          {...props}
        />
        <div className="flex items-start justify-between gap-2">
          {hasDesc ? (
            <span
              id={descId}
              className={cn(
                'text-xs',
                error ? 'text-destructive' : 'text-foreground-tertiary',
              )}
            >
              {error ?? hint}
            </span>
          ) : (
            <span />
          )}
          {maxLength !== undefined && (
            <span className={cn('text-xs shrink-0', counterColor)}>
              {currentLength} / {maxLength}
            </span>
          )}
        </div>
      </div>
    )
  },
)

Textarea.displayName = 'Textarea'
