'use client'

import { cn } from '@/lib/utils'
import type { CalendarEvent } from '@/types/calendar'

interface EventItemProps {
  event: CalendarEvent
  onClick: (event: CalendarEvent) => void
}

function formatTime(iso: string): string {
  const date = new Date(iso)
  return date.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', hour12: false })
}

export function EventItem({ event, onClick }: EventItemProps) {
  const isTask = event.source === 'task'

  return (
    <button
      type="button"
      onClick={() => onClick(event)}
      className={cn(
        'w-full rounded border px-1.5 py-0.5 text-left text-xs transition-opacity hover:opacity-80',
        'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
        isTask
          ? 'border-primary/30 bg-primary/20 text-primary'
          : 'border-border bg-surface-elevated text-foreground',
      )}
    >
      <div className="flex items-baseline gap-1 overflow-hidden">
        {!event.allDay && (
          <span className={cn('shrink-0 text-[10px]', isTask ? 'text-primary/70' : 'text-foreground-secondary')}>
            {formatTime(event.start)}
          </span>
        )}
        <span className="flex-1 truncate font-medium leading-tight">
          {event.title}
        </span>
      </div>
    </button>
  )
}
