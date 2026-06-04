'use client'

import { useRef, useState } from 'react'
import { Button, Input, Textarea, Select } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { Task, TaskInput } from '@/types/task'

const PRIORITY_OPTIONS = [
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' },
]

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="2.5" width="13" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" />
      <path d="M1.5 6.5h13" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5.5 1v3M10.5 1v3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="5.5" cy="10" r="1" fill="currentColor" />
      <circle cx="8" cy="10" r="1" fill="currentColor" />
      <circle cx="10.5" cy="10" r="1" fill="currentColor" />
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

// new Date() はタイムゾーン変換するため使わず、文字列から直接抽出する
function parseDueDate(dueDate: string | null | undefined): { date: string; time: string } {
  if (!dueDate) return { date: '', time: '' }
  const tIndex = dueDate.indexOf('T')
  if (tIndex === -1) return { date: dueDate.slice(0, 10), time: '' }
  const date = dueDate.slice(0, 10)
  const timePart = dueDate.slice(tIndex + 1, tIndex + 6) // "HH:MM"
  const time = timePart === '00:00' ? '' : timePart
  return { date, time }
}

function formatDate(dateStr: string): string {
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

function PickerButton({
  type,
  value,
  onChange,
  label,
  placeholder,
  icon,
  min,
  disabled,
}: PickerButtonProps) {
  const ref = useRef<HTMLInputElement>(null)

  function handleClick() {
    ref.current?.showPicker()
  }

  const displayValue = value
    ? type === 'date'
      ? formatDate(value)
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

      {/* showPicker() のターゲット。visually hidden だが DOM に存在し dimensions を持つ */}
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

interface TaskFormProps {
  task?: Task
  initialDueDate?: string
  onSubmit: (input: TaskInput) => Promise<void>
  onCancel: () => void
}

export function TaskForm({ task, initialDueDate, onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [priority, setPriority] = useState(task?.priority ?? '')
  const parsed = parseDueDate(task?.due_date ?? initialDueDate)
  const [dueDate, setDueDate] = useState(parsed.date)
  const [dueTime, setDueTime] = useState(parsed.time)
  const [titleError, setTitleError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const now = new Date()
  const today = now.toISOString().split('T')[0]
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const timeMin = dueDate === today ? currentTime : undefined

  function handleDateChange(newDate: string) {
    setDueDate(newDate)
    // 今日に変更したとき、既存の時刻が過去ならクリア
    if (newDate === today && dueTime && dueTime < currentTime) {
      setDueTime('')
    }
  }

  function clearDue() {
    setDueDate('')
    setDueTime('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setTitleError('タイトルは必須です')
      return
    }
    setTitleError('')
    setIsSubmitting(true)
    try {
      let due_date: string | undefined
      if (dueDate) {
        due_date = dueTime ? `${dueDate}T${dueTime}:00` : dueDate
      }
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        priority: (priority as TaskInput['priority']) || undefined,
        due_date,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="タイトル"
        placeholder="タスクのタイトルを入力"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value)
          if (titleError) setTitleError('')
        }}
        error={titleError}
        required
      />

      <Textarea
        label="説明"
        placeholder="詳細を入力（任意）"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={3}
        autoResize
      />

      <Select
        label="優先度"
        options={PRIORITY_OPTIONS}
        value={priority}
        onChange={(v) => setPriority(v as string)}
        placeholder="優先度を選択（任意）"
      />

      {/* 期限セクション */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-foreground-secondary">
            期限設定
            <span className="ml-1 font-normal text-foreground-tertiary">（任意）</span>
          </span>
          {dueDate && (
            <button
              type="button"
              onClick={clearDue}
              className="text-xs text-foreground-tertiary transition-colors hover:text-destructive"
            >
              クリア
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <PickerButton
            type="date"
            label="日付"
            value={dueDate}
            onChange={handleDateChange}
            placeholder="日付を選択"
            icon={<CalendarIcon />}
            min={today}
          />
          <PickerButton
            type="time"
            label="時刻"
            value={dueTime}
            onChange={setDueTime}
            placeholder="時刻を選択"
            icon={<ClockIcon />}
            disabled={!dueDate}
            min={timeMin}
          />
        </div>

        {dueDate && dueTime && (
          <p className="text-xs text-primary">
            {new Date(`${dueDate}T${dueTime}`).toLocaleString('ja-JP', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              weekday: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}{' '}
            まで
          </p>
        )}
        {dueDate && !dueTime && (
          <p className="text-xs text-foreground-tertiary">
            時刻も設定するとより詳細な期限が設定できます
          </p>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          キャンセル
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {!!task ? '更新する' : '作成する'}
        </Button>
      </div>
    </form>
  )
}
