'use client'

import { Spinner } from '@/components/ui'
import { cn } from '@/lib/utils'

interface CalendarSyncProps {
  isSyncing: boolean
  lastSyncedAt: Date | null
  onSync: () => void
  error?: string | null
}

function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))

  if (diffMins < 1) return 'たった今'
  if (diffMins < 60) return `${diffMins}分前`
  if (diffHours < 24) return `${diffHours}時間前`

  // Same calendar day: show time
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  if (date >= todayStart) {
    return `今日 ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  }

  return date.toLocaleDateString('ja-JP', { month: 'long', day: 'numeric' })
}

export function CalendarSync({ isSyncing, lastSyncedAt, onSync, error }: CalendarSyncProps) {
  return (
    <div className="flex items-center gap-2">
      {error && (
        <span className="text-xs text-destructive">{error}</span>
      )}

      {!error && lastSyncedAt && (
        <span className="text-xs text-foreground-tertiary">
          {formatRelativeTime(lastSyncedAt)}
        </span>
      )}

      <button
        type="button"
        onClick={onSync}
        disabled={isSyncing}
        aria-label="Googleカレンダーと同期"
        className={cn(
          'flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground-secondary',
          'transition-all hover:border-primary/40 hover:text-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          'disabled:pointer-events-none disabled:opacity-40',
        )}
      >
        {isSyncing ? (
          <Spinner size="xs" className="shrink-0" />
        ) : (
          /* Google Calendar icon — simplified "G" calendar glyph */
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="1" y="2" width="12" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
            <path d="M1 5h12" stroke="currentColor" strokeWidth="1.2" />
            <path d="M4.5 1v2M9.5 1v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path
              d="M5.5 8.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        )}
        同期
      </button>
    </div>
  )
}
