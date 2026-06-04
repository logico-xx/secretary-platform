'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { EventItem } from './EventItem'
import type { CalendarEvent } from '@/types/calendar'

interface CalendarWeekViewProps {
  days: Date[]
  events: CalendarEvent[]
  isLoading: boolean
  onEventClick: (event: CalendarEvent) => void
  onSlotClick: (date: Date, hour: number) => void
}

const HOUR_PX = 48
const HOURS = Array.from({ length: 24 }, (_, i) => i)
const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土']

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function isSameDayAsIso(date: Date, iso: string): boolean {
  if (!iso.includes('T')) {
    const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
    return (
      date.getFullYear() === y &&
      date.getMonth() === m - 1 &&
      date.getDate() === d
    )
  }
  const b = new Date(iso)
  return isSameDay(date, b)
}

function localMidnight(iso: string): number {
  if (!iso.includes('T')) {
    const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
    return new Date(y, m - 1, d).getTime()
  }
  const dt = new Date(iso)
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime()
}

// Returns true if the event covers the given day (handles multi-day spans)
function eventCoversDay(event: CalendarEvent, day: Date): boolean {
  const dayMs = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime()
  const startMs = localMidnight(event.start)
  const endMs = localMidnight(event.end)
  if (event.allDay) {
    return startMs <= dayMs && dayMs < endMs
  }
  return startMs <= dayMs && dayMs <= endMs
}

function getEventPosition(
  event: CalendarEvent,
  date: Date,
): { top: number; height: number } | null {
  if (event.allDay) return null
  if (!eventCoversDay(event, date)) return null

  const start = new Date(event.start)
  const end = new Date(event.end)
  const FULL = 24 * 60 // minutes in a day

  const isStartDay = isSameDayAsIso(date, event.start)
  const isEndDay = isSameDayAsIso(date, event.end)

  let startMins: number
  let endMins: number

  if (isStartDay && isEndDay) {
    // Single-day event (most common case)
    startMins = start.getHours() * 60 + start.getMinutes()
    endMins = end.getHours() * 60 + end.getMinutes()
  } else if (isStartDay) {
    // First day of multi-day event: from start time to midnight
    startMins = start.getHours() * 60 + start.getMinutes()
    endMins = FULL
  } else if (isEndDay) {
    // Last day: from midnight to end time
    startMins = 0
    endMins = end.getHours() * 60 + end.getMinutes()
    // Event ends exactly at midnight — nothing to show on this day
    if (endMins === 0) return null
  } else {
    // Middle day: spans the full day
    startMins = 0
    endMins = FULL
  }

  const duration = Math.max(endMins - startMins, 30)
  return {
    top: (startMins / 60) * HOUR_PX,
    height: (duration / 60) * HOUR_PX,
  }
}

// Group overlapping timed events into columns for side-by-side display
function layoutTimedEvents(
  events: CalendarEvent[],
  date: Date,
): Array<{
  event: CalendarEvent
  col: number
  totalCols: number
  pos: { top: number; height: number }
}> {
  type TimedEvent = {
    event: CalendarEvent
    pos: { top: number; height: number }
  }
  const timed: TimedEvent[] = []

  for (const event of events) {
    const pos = getEventPosition(event, date)
    if (pos) timed.push({ event, pos })
  }

  if (timed.length === 0) return []

  // Sort by start time
  timed.sort((a, b) => a.pos.top - b.pos.top)

  // Assign columns greedily
  const columns: number[] = [] // tracks the bottom (top+height) of the last event in each column
  const result: Array<{
    event: CalendarEvent
    col: number
    totalCols: number
    pos: { top: number; height: number }
  }> = []

  const colAssignments: number[] = []

  for (const { event, pos } of timed) {
    let placed = false
    for (let c = 0; c < columns.length; c++) {
      if (columns[c] <= pos.top) {
        columns[c] = pos.top + pos.height
        colAssignments.push(c)
        placed = true
        break
      }
    }
    if (!placed) {
      columns.push(pos.top + pos.height)
      colAssignments.push(columns.length - 1)
    }
    result.push({ event, col: 0, totalCols: 0, pos }) // totalCols filled below
  }

  // Assign actual col and totalCols by grouping overlapping events
  for (let i = 0; i < result.length; i++) {
    result[i].col = colAssignments[i]
  }

  // Determine totalCols for each event: max column index of all events overlapping with it + 1
  for (let i = 0; i < result.length; i++) {
    const { pos } = result[i]
    const bottom = pos.top + pos.height
    let maxCol = colAssignments[i]
    for (let j = 0; j < result.length; j++) {
      const other = result[j]
      // overlaps if intervals intersect
      if (
        other.pos.top < bottom &&
        other.pos.top + other.pos.height > pos.top
      ) {
        if (colAssignments[j] > maxCol) maxCol = colAssignments[j]
      }
    }
    result[i].totalCols = maxCol + 1
  }

  return result
}

function CurrentTimeLine({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>
}) {
  const now = new Date()
  const mins = now.getHours() * 60 + now.getMinutes()
  const top = (mins / 60) * HOUR_PX

  return (
    <div
      className="pointer-events-none absolute left-0 right-0 z-10 flex items-center"
      style={{ top }}
    >
      <div className="h-2 w-2 rounded-full bg-destructive" />
      <div className="h-px flex-1 bg-destructive" />
    </div>
  )
}

export function CalendarWeekView({
  days,
  events,
  isLoading,
  onEventClick,
  onSlotClick,
}: CalendarWeekViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Auto-scroll to current time on mount
  useEffect(() => {
    if (!scrollRef.current) return
    const now = new Date()
    const mins = now.getHours() * 60 + now.getMinutes()
    const scrollTop = Math.max(0, (mins / 60) * HOUR_PX - 200)
    scrollRef.current.scrollTop = scrollTop
  }, [])

  const allDayEvents = events.filter((e) => e.allDay)
  const isToday = (date: Date) => isSameDay(date, today)

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Day header row */}
      <div className="flex shrink-0 border-b border-border">
        {/* Time gutter spacer */}
        <div className="w-12 shrink-0" />
        {days.map((day, idx) => {
          const todayDay = isToday(day)
          const weekday = day.getDay()
          return (
            <div
              key={idx}
              className={cn(
                'flex flex-1 flex-col items-center border-l border-border py-2',
                todayDay && 'bg-primary/5',
              )}
            >
              <span
                className={cn(
                  'text-xs font-medium',
                  weekday === 0
                    ? 'text-destructive/70'
                    : weekday === 6
                      ? 'text-primary/70'
                      : 'text-foreground-secondary',
                )}
              >
                {WEEKDAY_LABELS[weekday]}
              </span>
              <span
                className={cn(
                  'mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold',
                  todayDay
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground',
                )}
              >
                {day.getDate()}
              </span>
            </div>
          )
        })}
      </div>

      {/* All-day events banner */}
      {allDayEvents.length > 0 && (
        <div className="flex shrink-0 border-b border-border">
          <div className="flex w-12 shrink-0 items-center justify-end pr-2">
            <span className="text-[10px] text-foreground-tertiary">終日</span>
          </div>
          {days.map((day, idx) => {
            const dayAllDay = allDayEvents.filter((e) => eventCoversDay(e, day))
            const todayDay = isToday(day)
            return (
              <div
                key={idx}
                className={cn(
                  'flex flex-1 flex-col gap-0.5 border-l border-border p-0.5',
                  todayDay && 'bg-primary/5',
                )}
              >
                {dayAllDay.map((event) => (
                  <EventItem
                    key={event.id}
                    event={event}
                    onClick={onEventClick}
                  />
                ))}
              </div>
            )
          })}
        </div>
      )}

      {/* Scrollable time grid */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="flex" style={{ height: HOUR_PX * 24 }}>
          {/* Time gutter */}
          <div className="relative w-12 shrink-0">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="absolute right-2 flex items-start"
                style={{ top: hour * HOUR_PX - 7, height: HOUR_PX }}
              >
                {hour > 0 && (
                  <span className="text-[10px] text-foreground-tertiary">
                    {String(hour).padStart(2, '0')}:00
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map((day, dayIdx) => {
            const todayDay = isToday(day)
            const isPast = day < today
            const timedLayout = layoutTimedEvents(events, day)

            return (
              <div
                key={dayIdx}
                className={cn(
                  'relative flex-1 border-l border-border',
                  todayDay && 'bg-primary/5',
                )}
              >
                {/* Hour grid lines and click slots */}
                {HOURS.map((hour) => (
                  <button
                    key={hour}
                    type="button"
                    onClick={() => onSlotClick(day, hour)}
                    className={cn(
                      'absolute inset-x-0 border-b border-border/50 transition-colors hover:bg-surface-elevated/40',
                      'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
                    )}
                    style={{ top: hour * HOUR_PX, height: HOUR_PX }}
                    aria-label={`${day.getMonth() + 1}月${day.getDate()}日 ${hour}:00`}
                  />
                ))}

                {/* Current time line — only on today's column */}
                {todayDay && <CurrentTimeLine containerRef={scrollRef} />}

                {/* Skeleton */}
                {isLoading && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col gap-8 p-1 pt-8">
                    {[...Array(3)].map((_, i) => (
                      <div
                        key={i}
                        className="animate-pulse rounded bg-surface-elevated"
                        style={{ height: HOUR_PX * 1.5 }}
                      />
                    ))}
                  </div>
                )}

                {/* Timed events */}
                {!isLoading &&
                  timedLayout.map(({ event, col, totalCols, pos }) => {
                    const width = `${100 / totalCols}%`
                    const left = `${(col / totalCols) * 100}%`
                    return (
                      <div
                        key={event.id}
                        className={cn(
                          'absolute z-[1] px-0.5',
                          isPast && 'opacity-60',
                        )}
                        style={{
                          top: pos.top,
                          height: Math.max(pos.height, 24),
                          left,
                          width,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onEventClick(event)}
                          className={cn(
                            'h-full w-full overflow-hidden rounded border px-1 py-0.5 text-left text-xs transition-opacity hover:opacity-80',
                            'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
                            event.source === 'task'
                              ? 'border-primary/30 bg-primary/20 text-primary'
                              : 'border-border bg-surface-elevated text-foreground',
                          )}
                        >
                          <span className="block truncate font-medium leading-tight">
                            {event.title}
                          </span>
                          <span
                            className={cn(
                              'block text-[10px]',
                              event.source === 'task'
                                ? 'text-primary/70'
                                : 'text-foreground-secondary',
                            )}
                          >
                            {new Date(event.start).toLocaleTimeString('ja-JP', {
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: false,
                            })}
                          </span>
                        </button>
                      </div>
                    )
                  })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
