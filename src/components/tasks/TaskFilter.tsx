'use client'

import { Button, Select } from '@/components/ui'
import type { TaskFilters } from '@/types/task'

const STATUS_OPTIONS = [
  { value: 'all', label: '全て' },
  { value: 'pending', label: '未完了' },
  { value: 'completed', label: '完了' },
]

const PRIORITY_OPTIONS = [
  { value: 'all', label: '全ての優先度' },
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' },
]

const DUE_RANGE_OPTIONS = [
  { value: 'all', label: '全ての期限' },
  { value: 'today', label: '今日' },
  { value: 'week', label: '今週' },
  { value: 'month', label: '今月' },
  { value: 'overdue', label: '期限切れ' },
]

interface TaskFilterProps {
  filters: TaskFilters
  onChange: (filters: TaskFilters) => void
}

function hasActiveFilters(filters: TaskFilters): boolean {
  return (
    (!!filters.status && filters.status !== 'all') ||
    (!!filters.priority && filters.priority !== 'all') ||
    (!!filters.dueRange && filters.dueRange !== 'all')
  )
}

export function TaskFilter({ filters, onChange }: TaskFilterProps) {
  const active = hasActiveFilters(filters)

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-36">
        <Select
          options={STATUS_OPTIONS}
          value={filters.status ?? 'all'}
          onChange={(v) =>
            onChange({ ...filters, status: v as TaskFilters['status'] })
          }
          label="ステータス"
        />
      </div>

      <div className="w-36">
        <Select
          options={PRIORITY_OPTIONS}
          value={filters.priority ?? 'all'}
          onChange={(v) =>
            onChange({ ...filters, priority: v as TaskFilters['priority'] })
          }
          label="優先度"
        />
      </div>

      <div className="w-40">
        <Select
          options={DUE_RANGE_OPTIONS}
          value={filters.dueRange ?? 'all'}
          onChange={(v) =>
            onChange({ ...filters, dueRange: v as TaskFilters['dueRange'] })
          }
          label="期限"
        />
      </div>

      {active && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            onChange({ status: 'all', priority: 'all', dueRange: 'all' })
          }
          className="text-foreground-tertiary hover:text-foreground"
        >
          クリア
        </Button>
      )}
    </div>
  )
}
