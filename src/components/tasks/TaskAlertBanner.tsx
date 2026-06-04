'use client'

import { useTaskAlerts } from '@/hooks/tasks/useTaskAlerts'

// タイムゾーン変換なしで日時を整形
function formatDueDate(dueDate: string): string {
  const hasTime = dueDate.includes('T')
  const localStr = hasTime ? dueDate.slice(0, 16) : dueDate.slice(0, 10) // "YYYY-MM-DDTHH:MM" or "YYYY-MM-DD"
  const [datePart, timePart] = localStr.split('T')
  const [, month, day] = (datePart ?? '').split('-')
  const base = `${Number(month)}月${Number(day)}日`
  return timePart ? `${base} ${timePart}` : base
}

function AlertIcon({ className }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" className={className}>
      <path d="M9 2L1.5 15.5h15L9 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9 7.5v3.5M9 12.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function TaskAlertBanner() {
  const { overdue, upcoming, all, isLoading } = useTaskAlerts()

  if (isLoading || all.length === 0) return null

  const hasOverdue = overdue.length > 0
  const nearest = all[0]

  return (
    <div className="mb-6 flex flex-col gap-2">
      {/* 期限切れ */}
      {hasOverdue && (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3">
          <AlertIcon className="mt-0.5 shrink-0 text-destructive" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-destructive">
              期限切れのタスクが{overdue.length}件あります
            </p>
            <p className="mt-0.5 truncate text-xs text-foreground-secondary">
              {overdue[0].title}
              {overdue[0].due_date && (
                <span className="ml-1 text-destructive/70">
                  ({formatDueDate(overdue[0].due_date)}に期限切れ)
                </span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* 期限間近 */}
      {upcoming.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3">
          <AlertIcon className="mt-0.5 shrink-0 text-warning" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-warning">
              期限が近いタスクが{upcoming.length}件あります
            </p>
            <p className="mt-0.5 truncate text-xs text-foreground-secondary">
              最も近い期限: {(hasOverdue ? upcoming[0] : nearest).title}
              {(hasOverdue ? upcoming[0] : nearest).due_date && (
                <span className="ml-1">
                  ({formatDueDate((hasOverdue ? upcoming[0] : nearest).due_date!)}まで)
                </span>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
