'use client'

import { useRef, useState } from 'react'
import { Button, Input, Textarea } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { CalendarEvent, CalendarEventInput } from '@/types/calendar'

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="2.5" width="13" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" />
      <path d="M1.5 6.5h13" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5.5 1v3M10.5 1v3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 5v3.5l2.5 1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function formatDateDisplay(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`)
  return d.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  })
}

interface PickerButtonProps {
  type: 'date' | 'time'
  value: string
  onChange: (v: string) => void
  label: string
  placeholder: string
  icon: React.ReactNode
  min?: string
  disabled?: boolean
}

function PickerButton({ type, value, onChange, label, placeholder, icon, min, disabled }: PickerButtonProps) {
  const ref = useRef<HTMLInputElement>(null)

  function handleClick() {
    ref.current?.showPicker()
  }

  const displayValue = value
    ? type === 'date'
      ? formatDateDisplay(value)
      : value
    : null

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-foreground-secondary">{label}</span>
      <button
        type="button"
        disabled={disabled}
        onClick={handleClick}
        className={cn(
          'flex w-full items-center gap-3 rounded-lg border px-3.5 py-3 text-left transition-all',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          disabled
            ? 'cursor-not-allowed border-border bg-surface opacity-40'
            : value
              ? 'border-primary/50 bg-primary/5 hover:border-primary/70'
              : 'border-border bg-surface hover:border-primary/40 hover:bg-surface-secondary',
        )}
      >
        <span className={cn('shrink-0', value ? 'text-primary' : 'text-foreground-tertiary')}>
          {icon}
        </span>
        <span className={cn('flex-1 text-sm', displayValue ? 'text-foreground' : 'text-foreground-tertiary')}>
          {displayValue ?? placeholder}
        </span>
        <span className="shrink-0 rounded bg-surface-secondary px-1.5 py-0.5 text-xs text-foreground-secondary">
          選択
        </span>
      </button>

      <input
        ref={ref}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute h-px w-px overflow-hidden opacity-0"
        style={{ clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap' }}
      />
    </div>
  )
}

// Parse an ISO string into local date and time components for form display.
// Handles any timezone (Z, +09:00, etc.) by converting to the user's local time.
function parseIso(iso: string | undefined): { date: string; time: string } {
  if (!iso) return { date: '', time: '' }
  if (!iso.includes('T')) return { date: iso.slice(0, 10), time: '' }
  const d = new Date(iso)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return { date: `${year}-${month}-${day}`, time: `${hour}:${min}` }
}

interface EventFormProps {
  event?: CalendarEvent
  initialDate?: Date
  onSubmit: (input: CalendarEventInput) => Promise<void>
  onCancel: () => void
}

export function EventForm({ event, initialDate, onSubmit, onCancel }: EventFormProps) {
  const parsedStart = parseIso(event?.start)
  const parsedEnd = parseIso(event?.end)

  // Derive initial date string from initialDate prop if creating a new event
  const initialDateStr = initialDate
    ? `${initialDate.getFullYear()}-${String(initialDate.getMonth() + 1).padStart(2, '0')}-${String(initialDate.getDate()).padStart(2, '0')}`
    : ''

  const [title, setTitle] = useState(event?.title ?? '')
  const [allDay, setAllDay] = useState(event?.allDay ?? false)
  const [startDate, setStartDate] = useState(parsedStart.date || initialDateStr)
  const [startTime, setStartTime] = useState(parsedStart.time)
  const [endDate, setEndDate] = useState(parsedEnd.date || initialDateStr)
  const [endTime, setEndTime] = useState(parsedEnd.time)
  const [location, setLocation] = useState(event?.location ?? '')
  const [description, setDescription] = useState(event?.description ?? '')
  const [titleError, setTitleError] = useState('')
  const [rangeError, setRangeError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleAllDayChange(checked: boolean) {
    setAllDay(checked)
    if (checked) {
      setStartTime('')
      setEndTime('')
    }
  }

  function buildIso(date: string, time: string, isAllDay: boolean): string {
    if (!date) return ''
    if (isAllDay) return date
    // Convert local date+time to UTC ISO string — accepted by Google Calendar API for both POST and PATCH
    return new Date(`${date}T${time || '00:00'}:00`).toISOString()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    let valid = true

    if (!title.trim()) {
      setTitleError('タイトルは必須です')
      valid = false
    } else {
      setTitleError('')
    }

    const startIso = buildIso(startDate, startTime, allDay)
    const endIso = buildIso(endDate, endTime, allDay)

    if (startIso && endIso) {
      const startMs = new Date(startIso).getTime()
      const endMs = new Date(endIso).getTime()
      if (endMs < startMs) {
        setRangeError('終了は開始より後に設定してください')
        valid = false
      } else {
        setRangeError('')
      }
    } else {
      setRangeError('')
    }

    if (!valid) return

    setIsSubmitting(true)
    try {
      await onSubmit({
        title: title.trim(),
        start: startIso,
        end: endIso,
        allDay,
        location: location.trim() || undefined,
        description: description.trim() || undefined,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="タイトル"
        placeholder="イベントのタイトルを入力"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value)
          if (titleError) setTitleError('')
        }}
        error={titleError}
        required
      />

      {/* All-day toggle */}
      <label className="flex cursor-pointer items-center gap-2.5">
        <input
          type="checkbox"
          checked={allDay}
          onChange={(e) => handleAllDayChange(e.target.checked)}
          className="h-4 w-4 rounded border-border accent-primary"
        />
        <span className="text-sm text-foreground-secondary">終日</span>
      </label>

      {/* Start date/time */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-foreground-secondary">開始</span>
        <div className={cn('grid gap-2', allDay ? 'grid-cols-1' : 'grid-cols-2')}>
          <PickerButton
            type="date"
            label="日付"
            value={startDate}
            onChange={(v) => {
              setStartDate(v)
              // Keep end date >= start date
              if (endDate && endDate < v) setEndDate(v)
              if (rangeError) setRangeError('')
            }}
            placeholder="日付を選択"
            icon={<CalendarIcon />}
          />
          {!allDay && (
            <PickerButton
              type="time"
              label="時刻"
              value={startTime}
              onChange={(v) => {
                setStartTime(v)
                if (rangeError) setRangeError('')
              }}
              placeholder="時刻を選択"
              icon={<ClockIcon />}
              disabled={!startDate}
            />
          )}
        </div>
      </div>

      {/* End date/time */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-foreground-secondary">終了</span>
        <div className={cn('grid gap-2', allDay ? 'grid-cols-1' : 'grid-cols-2')}>
          <PickerButton
            type="date"
            label="日付"
            value={endDate}
            onChange={(v) => {
              setEndDate(v)
              if (rangeError) setRangeError('')
            }}
            placeholder="日付を選択"
            icon={<CalendarIcon />}
            min={startDate || undefined}
          />
          {!allDay && (
            <PickerButton
              type="time"
              label="時刻"
              value={endTime}
              onChange={(v) => {
                setEndTime(v)
                if (rangeError) setRangeError('')
              }}
              placeholder="時刻を選択"
              icon={<ClockIcon />}
              disabled={!endDate}
            />
          )}
        </div>
        {rangeError && (
          <p className="text-xs text-destructive">{rangeError}</p>
        )}
      </div>

      <Input
        label="場所"
        placeholder="場所を入力（任意）"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
      />

      <Textarea
        label="説明"
        placeholder="詳細を入力（任意）"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={3}
        autoResize
      />

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isSubmitting}>
          キャンセル
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {event ? '更新する' : '作成する'}
        </Button>
      </div>
    </form>
  )
}
