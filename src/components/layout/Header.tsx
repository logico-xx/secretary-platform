'use client'

import { cn } from '@/lib/utils'
import { UserMenu } from './UserMenu'

interface HeaderProps {
  onMenuToggle: () => void
  className?: string
}

export function Header({ onMenuToggle, className }: HeaderProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-border bg-surface px-4',
        className,
      )}
    >
      <button
        type="button"
        onClick={onMenuToggle}
        aria-label="メニューを開く"
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-lg text-foreground-secondary',
          'transition-colors hover:bg-surface-secondary hover:text-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          'lg:hidden',
        )}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path
            d="M2.5 4.5h13M2.5 9h13M2.5 13.5h13"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <div className="flex items-center gap-2 lg:hidden">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M6 1L1 4.5v5L6 12l5-2.5v-5L6 1z" fill="currentColor" />
          </svg>
        </div>
        <span className="text-sm font-semibold text-foreground">AI 秘書</span>
      </div>

      <div className="flex-1" />

      <button
        type="button"
        aria-label="通知"
        className={cn(
          'relative flex h-8 w-8 items-center justify-center rounded-lg text-foreground-secondary',
          'transition-colors hover:bg-surface-secondary hover:text-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        )}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path
            d="M9 2a5.5 5.5 0 0 0-5.5 5.5v3L2 12.5h14l-1.5-2V7.5A5.5 5.5 0 0 0 9 2z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M7.5 15.5a1.5 1.5 0 0 0 3 0"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <span
          aria-hidden="true"
          className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-primary"
        />
      </button>

      <UserMenu />
    </header>
  )
}
