'use client'

import { cn } from '@/lib/utils'
import { EventItem } from './EventItem'
import type { CalendarEvent } from '@/types/calendar'

interface CalendarViewProps {
  year: number
  month: number // 0-based
  events: CalendarEvent[]
  isLoading: boolean
  onEventClick: (event: CalendarEvent) => void
  onDayClick: (date: Date) => void
}

const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土']
const MAX_VISIBLE_EVENTS = 3

interface CalendarCell {
  date: Date
  isCurrentMonth: boolean
  isToday: boolean
}

function buildCalendarCells(year: number, month: number): CalendarCell[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // First day of the month and how many days to pad at the start (0=Sun)
  const firstDay = new Date(year, month, 1)
  const startPad = firstDay.getDay() // 0–6

  // Last day of the month
  const lastDay = new Date(year, month + 1, 0)

  const cells: CalendarCell[] = []

  // Days from previous month
  for (let i = startPad - 1; i >= 0; i--) {
    const date = new Date(year, month, -i)
    date.setHours(0, 0, 0, 0)
    cells.push({ date, isCurrentMonth: false, isToday: date.getTime() === today.getTime() })
  }

  // Days of this month
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d)
    date.setHours(0, 0, 0, 0)
    cells.push({ date, isCurrentMonth: true, isToday: date.getTime() === today.getTime() })
  }

  // Days from next month to fill the last row
  const remaining = 7 - (cells.length % 7)
  if (remaining < 7) {
    for (let d = 1; d <= remaining; d++) {
      const date = new Date(year, month + 1, d)
      date.setHours(0, 0, 0, 0)
      cells.push({ date, isCurrentMonth: false, isToday: false })
    }
  }

  return cells
}

// Returns midnight local time for any ISO string (date-only or datetime)
function localMidnight(iso: string): number {
  if (!iso.includes('T')) {
    const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
    return new Date(y, m - 1, d).getTime()
  }
  const dt = new Date(iso)
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime()
}

// Returns true if the event covers the given day
function eventCoversDay(event: CalendarEvent, day: Date): boolean {
  const dayMs = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime()
  const startMs = localMidnight(event.start)
  const endMs = localMidnight(event.end)
  if (event.allDay) {
    // Google Calendar uses exclusive end for all-day events (e.g. "Jun 5–7" → end="Jun 8")
    return startMs <= dayMs && dayMs < endMs
  }
  // Timed events: show on every day from start date through end date
  return startMs <= dayMs && dayMs <= endMs
}

function getEventsForDay(events: CalendarEvent[], date: Date): CalendarEvent[] {
  return events.filter((e) => eventCoversDay(e, date))
}

function SkeletonCell() {
  return (
    <div className="min-h-24 rounded-lg border border-border bg-surface p-1.5">
      <div className="mb-1.5 h-5 w-5 animate-pulse rounded-full bg-surface-elevated" />
      <div className="mb-1 h-3 w-full animate-pulse rounded bg-surface-elevated" />
      <div className="h-3 w-3/4 animate-pulse rounded bg-surface-elevated" />
    </div>
  )
}

export function CalendarView({
  year,
  month,
  events,
  isLoading,
  onEventClick,
  onDayClick,
}: CalendarViewProps) {
  const cells = buildCalendarCells(year, month)

  if (isLoading) {
    return (
      <div className="flex flex-col gap-px">
        {/* Weekday header */}
        <div className="grid grid-cols-7 gap-px">
          {WEEKDAY_LABELS.map((label, i) => (
            <div
              key={label}
              className={cn(
                'py-2 text-center text-xs font-medium text-foreground-secondary',
                i === 0 && 'text-destructive/70',
                i === 6 && 'text-primary/70',
              )}
            >
              {label}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-px">
          {Array.from({ length: 35 }).map((_, i) => (
            <SkeletonCell key={i} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-px">
      {/* Weekday header */}
      <div className="grid grid-cols-7 gap-px">
        {WEEKDAY_LABELS.map((label, i) => (
          <div
            key={label}
            className={cn(
              'py-2 text-center text-xs font-medium text-foreground-secondary',
              i === 0 && 'text-destructive/70',
              i === 6 && 'text-primary/70',
            )}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-px">
        {cells.map((cell, idx) => {
          const dayEvents = getEventsForDay(events, cell.date)
          const visible = dayEvents.slice(0, MAX_VISIBLE_EVENTS)
          const overflow = dayEvents.length - MAX_VISIBLE_EVENTS
          const weekday = cell.date.getDay()

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onDayClick(cell.date)}
              className={cn(
                'group min-h-24 w-full rounded-lg border p-1.5 text-left transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                cell.isCurrentMonth
                  ? 'border-border bg-surface hover:border-primary/30 hover:bg-surface-elevated'
                  : 'border-border-subtle bg-surface/40 hover:bg-surface',
              )}
            >
              {/* Day number */}
              <div className="mb-1 flex items-center justify-start px-0.5">
                <span
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
                    cell.isToday
                      ? 'bg-primary text-primary-foreground'
                      : cell.isCurrentMonth
                        ? weekday === 0
                          ? 'text-destructive/70'
                          : weekday === 6
                            ? 'text-primary/70'
                            : 'text-foreground'
                        : 'text-foreground-tertiary',
                  )}
                >
                  {cell.date.getDate()}
                </span>
              </div>

              {/* Events */}
              <div className="flex flex-col gap-0.5">
                {visible.map((event) => (
                  <div
                    key={event.id}
                    onClick={(e) => {
                      // Prevent the day click from also firing
                      e.stopPropagation()
                    }}
                  >
                    <EventItem event={event} onClick={onEventClick} />
                  </div>
                ))}

                {overflow > 0 && (
                  <span className="px-1 text-[10px] text-foreground-tertiary">
                    +{overflow}件
                  </span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
