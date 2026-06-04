'use client'

import React, { useId, forwardRef } from 'react'
import { cn } from '@/lib/utils'

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { label, error, hint, leftIcon, rightIcon, className, id, ...props },
    ref,
  ) => {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const descId = `${inputId}-desc`
    const hasDesc = !!(error || hint)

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
        <div className="relative">
          {leftIcon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-tertiary">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-describedby={hasDesc ? descId : undefined}
            aria-invalid={!!error}
            className={cn(
              'w-full bg-surface border border-border rounded text-sm text-foreground',
              'placeholder:text-foreground-tertiary px-3.5 py-2.5',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-primary/60',
              'hover:border-border-subtle',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              error &&
                'border-destructive/60 focus:ring-destructive/30 focus:border-destructive/60',
              className,
            )}
            {...props}
          />
          {rightIcon && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-tertiary">
              {rightIcon}
            </span>
          )}
        </div>
        {hasDesc && (
          <span
            id={descId}
            className={cn(
              'text-xs',
              error ? 'text-destructive' : 'text-foreground-tertiary',
            )}
          >
            {error ?? hint}
          </span>
        )}
      </div>
    )
  },
)

Input.displayName = 'Input'
