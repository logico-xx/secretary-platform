import React from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps {
  variant?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'success'
    | 'warning'
    | 'destructive'
    | 'high'
    | 'medium'
    | 'low'
  size?: 'sm' | 'md'
  removable?: boolean
  onRemove?: () => void
  children: React.ReactNode
  className?: string
}

const variantMap: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'bg-surface-secondary text-foreground-secondary border border-border',
  primary: 'bg-primary/15 text-primary border border-primary/30',
  secondary: 'bg-secondary text-secondary-foreground border border-border',
  success: 'bg-success/15 text-success border border-success/30',
  warning: 'bg-warning/15 text-warning border border-warning/30',
  destructive: 'bg-destructive/15 text-destructive border border-destructive/30',
  high: 'badge-high',
  medium: 'badge-medium',
  low: 'badge-low',
}

const sizeMap: Record<NonNullable<BadgeProps['size']>, string> = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
}

export function Badge({
  variant = 'default',
  size = 'md',
  removable = false,
  onRemove,
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        sizeMap[size],
        variantMap[variant],
        className,
      )}
    >
      {children}
      {removable && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="削除"
          className="opacity-60 hover:opacity-100 transition-opacity duration-150 flex-shrink-0 flex items-center justify-center"
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M7.5 2.5L2.5 7.5M2.5 2.5L7.5 7.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </span>
  )
}
