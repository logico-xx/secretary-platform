'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { Task, Priority } from '@/types/task'

const PRIORITY_LABEL: Record<Priority, string> = {
  high: '高',
  medium: '中',
  low: '低',
}

interface DueDateDisplay {
  label: string
  sublabel?: string
  className: string
}

function getDueDateDisplay(dueDate: string | null): DueDateDisplay | null {
  if (!dueDate) return null

  const hasTime = dueDate.includes('T')
  // タイムゾーン変換を避けるため "+00:00"/"Z" を除いたローカル扱いの文字列で Date を生成
  const localStr = hasTime ? dueDate.slice(0, 19) : `${dueDate}T00:00:00`
  const due = new Date(localStr)
  const now = new Date()

  if (!hasTime) {
    // 日付のみ — 日単位で比較
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    due.setHours(0, 0, 0, 0)
    const diffDays = Math.round(
      (due.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24),
    )
    if (diffDays < 0) return { label: `${Math.abs(diffDays)}日超過`, className: 'text-destructive' }
    if (diffDays === 0) return { label: '今日まで', className: 'text-warning' }
    if (diffDays <= 2) return { label: `残り${diffDays}日`, className: 'text-warning' }
    return { label: `残り${diffDays}日`, className: 'text-foreground-tertiary' }
  }

  // 時刻あり — 分単位で精密計算
  const diffMs = due.getTime() - now.getTime()
  const totalMins = Math.floor(Math.abs(diffMs) / (1000 * 60))
  const totalHours = Math.floor(Math.abs(diffMs) / (1000 * 60 * 60))
  const totalDays = Math.floor(Math.abs(diffMs) / (1000 * 60 * 60 * 24))

  const sublabel = due.toLocaleString('ja-JP', {
    month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })

  if (diffMs < 0) {
    // 超過
    let label: string
    if (totalMins < 60) label = `${totalMins}分超過`
    else if (totalHours < 24) label = `${totalHours}時間超過`
    else label = `${totalDays}日超過`
    return { label, sublabel, className: 'text-destructive' }
  }

  // 残り時間
  let label: string
  let className: string
  if (totalMins < 60) {
    label = `残り${totalMins}分`
    className = 'text-destructive'
  } else if (totalHours < 24) {
    const mins = totalMins % 60
    label = mins > 0 ? `残り${totalHours}時間${mins}分` : `残り${totalHours}時間`
    className = 'text-warning'
  } else {
    const hours = totalHours % 24
    label = hours > 0 ? `残り${totalDays}日${hours}時間` : `残り${totalDays}日`
    className = totalDays <= 2 ? 'text-warning' : 'text-foreground-tertiary'
  }

  return { label, sublabel, className }
}

interface TaskItemProps {
  task: Task
  onToggle: (id: string) => Promise<void>
  onEdit: (task: Task) => void
  onDelete: (id: string) => Promise<void>
}

export function TaskItem({ task, onToggle, onEdit, onDelete }: TaskItemProps) {
  const [isToggling, setIsToggling] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const dueDateDisplay = getDueDateDisplay(task.due_date)
  const isCompleted = task.status === 'completed'

  async function handleToggle() {
    if (isToggling) return
    setIsToggling(true)
    try {
      await onToggle(task.id)
    } finally {
      setIsToggling(false)
    }
  }

  async function handleDelete() {
    if (isDeleting) return
    setIsDeleting(true)
    try {
      await onDelete(task.id)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div
      className={cn(
        'group flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-3.5 transition-all duration-150',
        'hover:border-border hover:bg-surface-elevated',
        isCompleted && 'opacity-60',
      )}
    >
      {/* Checkbox */}
      <button
        type="button"
        onClick={handleToggle}
        disabled={isToggling}
        aria-label={isCompleted ? 'タスクを未完了にする' : 'タスクを完了にする'}
        className={cn(
          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          isCompleted
            ? 'border-success bg-success/20 text-success'
            : 'border-border hover:border-primary',
          isToggling && 'opacity-50',
        )}
      >
        {isCompleted && (
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 5.5l2 2 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'text-sm font-medium text-foreground',
              isCompleted && 'line-through text-foreground-secondary',
            )}
          >
            {task.title}
          </span>

          {task.priority && (
            <Badge variant={task.priority} size="sm">
              {PRIORITY_LABEL[task.priority]}
            </Badge>
          )}
        </div>

        {task.description && (
          <p className="mt-1 line-clamp-2 text-xs text-foreground-secondary">
            {task.description}
          </p>
        )}

        {dueDateDisplay && (
          <div className="mt-1 flex items-center gap-1.5">
            <span className={cn('text-xs font-medium', dueDateDisplay.className)}>
              {dueDateDisplay.label}
            </span>
            {dueDateDisplay.sublabel && (
              <>
                <span className="text-xs text-foreground-tertiary">·</span>
                <span className="text-xs text-foreground-tertiary">
                  {dueDateDisplay.sublabel}
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Actions — visible on hover */}
      <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label="編集"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-foreground-secondary transition-colors hover:bg-surface-secondary hover:text-foreground"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5z"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <button
          type="button"
          onClick={handleDelete}
          disabled={isDeleting}
          aria-label="削除"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-foreground-secondary transition-colors hover:bg-destructive/15 hover:text-destructive"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 3.5h10M5.5 3.5V2.5h3v1M4 3.5l.5 8h5l.5-8"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  )
}
