'use client'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui'
import { CalendarSync } from './CalendarSync'
import type { ViewMode } from '@/types/calendar'

interface CalendarHeaderProps {
  currentDate: Date
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  onPrev: () => void
  onNext: () => void
  isSyncing?: boolean
  lastSyncedAt?: Date | null
  onSync?: () => void
  needsReauth?: boolean
  onReauth?: () => void
}

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      {direction === 'left' ? (
        <path
          d="M10 3L5 8l5 5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M6 3l5 5-5 5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}

function getTitle(currentDate: Date, viewMode: ViewMode): string {
  if (viewMode === 'month') {
    return currentDate.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
    })
  }
  if (viewMode === 'week') {
    const sun = new Date(currentDate)
    sun.setDate(currentDate.getDate() - currentDate.getDay())
    const sat = new Date(sun)
    sat.setDate(sun.getDate() + 6)
    const fmt = (d: Date) =>
      d.toLocaleDateString('ja-JP', { month: 'long', day: 'numeric' })
    return `${fmt(sun)}〜${fmt(sat)}`
  }
  // day
  return currentDate.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  })
}

function getPrevLabel(viewMode: ViewMode): string {
  if (viewMode === 'month') return '前月'
  if (viewMode === 'week') return '前週'
  return '前日'
}

function getNextLabel(viewMode: ViewMode): string {
  if (viewMode === 'month') return '翌月'
  if (viewMode === 'week') return '翌週'
  return '翌日'
}

export function CalendarHeader({
  currentDate,
  viewMode,
  onViewModeChange,
  onPrev,
  onNext,
  isSyncing = false,
  lastSyncedAt = null,
  onSync,
  needsReauth = false,
  onReauth,
}: CalendarHeaderProps) {
  const title = getTitle(currentDate, viewMode)

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
      {/* Navigation */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          aria-label={getPrevLabel(viewMode)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-foreground-secondary transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronIcon direction="left" />
        </button>

        <h2 className="min-w-[10rem] text-center text-base font-semibold text-foreground">
          {title}
        </h2>

        <button
          type="button"
          onClick={onNext}
          aria-label={getNextLabel(viewMode)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-foreground-secondary transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronIcon direction="right" />
        </button>
      </div>

      {/* View mode tabs */}
      <div className="flex rounded-lg border border-border bg-surface p-0.5">
        {(['month', 'week', 'day'] as ViewMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onViewModeChange(mode)}
            className={cn(
              'rounded-md px-3 py-1 text-xs font-medium transition-all',
              viewMode === mode
                ? 'bg-surface-elevated text-foreground shadow-sm'
                : 'text-foreground-secondary hover:text-foreground',
            )}
          >
            {mode === 'month' ? '月' : mode === 'week' ? '週' : '日'}
          </button>
        ))}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Reauth banner or sync control */}
      {needsReauth ? (
        <Button variant="primary" size="sm" onClick={onReauth}>
          Google カレンダーを接続
        </Button>
      ) : (
        onSync && (
          <CalendarSync
            isSyncing={isSyncing}
            lastSyncedAt={lastSyncedAt}
            onSync={onSync}
          />
        )
      )}
    </div>
  )
}
