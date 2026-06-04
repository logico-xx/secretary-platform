'use client'

import { useState } from 'react'
import { Badge, Button } from '@/components/ui'
import { cn } from '@/lib/utils'
import {
  DOCUMENT_TYPE_LABELS,
  type DocumentType,
  type ProofreadResult,
} from '@/types/document'

interface ProofreadHistoryProps {
  history: ProofreadResult[]
  isLoading: boolean
  onDelete: (id: string) => Promise<void>
  onRestore: (result: ProofreadResult) => void
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${yyyy}/${mm}/${dd} ${hh}:${min}`
}

function TrashIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 3.5h10M5.5 3.5V2.5a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v1M11.5 3.5l-.7 7.3a1 1 0 0 1-1 .9H4.2a1 1 0 0 1-1-.9L2.5 3.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SkeletonHistoryItem() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-3.5">
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/3 animate-pulse rounded bg-surface-secondary" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-surface-secondary" />
      </div>
    </div>
  )
}

function HistoryItem({
  item,
  onDelete,
  onRestore,
}: {
  item: ProofreadResult
  onDelete: (id: string) => Promise<void>
  onRestore: (result: ProofreadResult) => void
}) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation()
    setDeleting(true)
    try {
      await onDelete(item.id)
    } finally {
      setDeleting(false)
    }
  }

  const previewTitle =
    item.title ||
    item.original.slice(0, 40).replace(/\n/g, ' ') +
      (item.original.length > 40 ? '…' : '')

  return (
    <div
      className={cn(
        'group flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-3.5',
        'cursor-pointer transition-colors hover:bg-surface-secondary',
      )}
      role="button"
      tabIndex={0}
      onClick={() => onRestore(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onRestore(item)
      }}
    >
      <div className="flex-1 min-w-0 space-y-1.5">
        <p className="text-sm font-medium text-foreground truncate">
          {previewTitle}
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-foreground-tertiary">
            {formatDate(item.createdAt)}
          </span>
          <Badge variant="default" size="sm">
            {DOCUMENT_TYPE_LABELS[item.documentType]}
          </Badge>
          {item.suggestions.length > 0 && (
            <Badge variant="warning" size="sm">
              提案 {item.suggestions.length}件
            </Badge>
          )}
        </div>
      </div>

      <Button
        variant="ghost"
        size="sm"
        loading={deleting}
        onClick={handleDelete}
        aria-label="削除"
        className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        {!deleting && <TrashIcon />}
      </Button>
    </div>
  )
}

const ALL_FILTER = 'all' as const
type FilterValue = DocumentType | typeof ALL_FILTER

const FILTER_OPTIONS: { value: FilterValue; label: string }[] = [
  { value: ALL_FILTER, label: 'すべて' },
  ...Object.entries(DOCUMENT_TYPE_LABELS).map(([value, label]) => ({
    value: value as DocumentType,
    label,
  })),
]

export function ProofreadHistory({
  history,
  isLoading,
  onDelete,
  onRestore,
}: ProofreadHistoryProps) {
  const [filter, setFilter] = useState<FilterValue>(ALL_FILTER)

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        <SkeletonHistoryItem />
        <SkeletonHistoryItem />
        <SkeletonHistoryItem />
      </div>
    )
  }

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface py-12 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-secondary text-foreground-tertiary mb-3">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="3"
              y="2"
              width="14"
              height="16"
              rx="3"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M7 7h6M7 10h6M7 13h4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <p className="text-sm font-medium text-foreground-secondary">
          まだ校正履歴はありません
        </p>
        <p className="mt-1 text-xs text-foreground-tertiary">
          文章を校正すると、ここに履歴が表示されます
        </p>
      </div>
    )
  }

  const filtered =
    filter === ALL_FILTER
      ? history
      : history.filter((item) => item.documentType === filter)

  return (
    <div className="flex flex-col gap-3">
      {/* Filter buttons */}
      <div className="flex flex-wrap gap-1.5">
        {FILTER_OPTIONS.map((opt) => {
          const count =
            opt.value === ALL_FILTER
              ? history.length
              : history.filter((item) => item.documentType === opt.value).length
          if (opt.value !== ALL_FILTER && count === 0) return null
          return (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                filter === opt.value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-surface text-foreground-secondary hover:bg-surface-secondary',
              )}
            >
              {opt.label}
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                  filter === opt.value
                    ? 'bg-primary/20 text-primary'
                    : 'bg-surface-secondary text-foreground-tertiary',
                )}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* History list */}
      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-foreground-tertiary">
          該当する履歴がありません
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((item) => (
            <HistoryItem
              key={item.id}
              item={item}
              onDelete={onDelete}
              onRestore={onRestore}
            />
          ))}
        </div>
      )}
    </div>
  )
}
