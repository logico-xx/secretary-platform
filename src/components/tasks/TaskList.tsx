'use client'

import { TaskItem } from './TaskItem'
import type { Task, TaskFilters } from '@/types/task'

function SkeletonItem() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-3.5">
      <div className="mt-0.5 h-5 w-5 shrink-0 animate-pulse rounded-full bg-surface-secondary" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/3 animate-pulse rounded bg-surface-secondary" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-surface-secondary" />
      </div>
    </div>
  )
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-secondary text-foreground-tertiary">
        <svg
          width="22"
          height="22"
          viewBox="0 0 22 22"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="2"
            y="2"
            width="18"
            height="18"
            rx="4"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M7 11l3 3 5-5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <p className="mt-3 text-sm font-medium text-foreground-secondary">
        {hasFilters
          ? 'フィルタに一致するタスクはありません'
          : 'タスクがありません'}
      </p>
      <p className="mt-1 text-xs text-foreground-tertiary">
        {hasFilters
          ? '条件を変更するかフィルタをクリアしてください'
          : '「タスクを追加」ボタンから新しいタスクを作成できます'}
      </p>
    </div>
  )
}

interface TaskListProps {
  tasks: Task[]
  isLoading: boolean
  filters?: TaskFilters
  onToggle: (id: string) => Promise<void>
  onEdit: (task: Task) => void
  onDelete: (id: string) => Promise<void>
}

function hasActiveFilters(filters?: TaskFilters): boolean {
  if (!filters) return false
  return (
    (!!filters.status && filters.status !== 'all') ||
    (!!filters.priority && filters.priority !== 'all') ||
    (!!filters.dueRange && filters.dueRange !== 'all')
  )
}

export function TaskList({
  tasks,
  isLoading,
  filters,
  onToggle,
  onEdit,
  onDelete,
}: TaskListProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        <SkeletonItem />
        <SkeletonItem />
        <SkeletonItem />
      </div>
    )
  }

  if (tasks.length === 0) {
    return <EmptyState hasFilters={hasActiveFilters(filters)} />
  }

  return (
    <div className="flex flex-col gap-2">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
