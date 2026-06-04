'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Badge, Button } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { ResearchResult } from '@/types/research'

interface ResearchHistoryProps {
  history: ResearchResult[]
  isLoading: boolean
  onDelete: (id: string) => Promise<void>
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

function SkeletonItem() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-3.5">
      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/4 animate-pulse rounded bg-surface-secondary" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-surface-secondary" />
      </div>
    </div>
  )
}

function HistoryItem({
  item,
  onDelete,
}: {
  item: ResearchResult
  onDelete: (id: string) => Promise<void>
}) {
  const router = useRouter()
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

  function handleClick() {
    router.push(`/dashboard/documents/research/${item.id}`)
  }

  return (
    <div
      className={cn(
        'group flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-3.5',
        'cursor-pointer transition-colors hover:bg-surface-secondary',
      )}
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleClick()
      }}
    >
      <div className="flex-1 min-w-0 space-y-1.5">
        <p className="truncate text-sm font-medium text-foreground">
          {item.query}
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-foreground-tertiary">
            {formatDate(item.createdAt)}
          </span>
          {item.sources.length > 0 && (
            <Badge variant="default" size="sm">
              ソース {item.sources.length}件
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
        className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-foreground-tertiary hover:text-destructive"
      >
        {!deleting && <TrashIcon />}
      </Button>
    </div>
  )
}

export function ResearchHistory({
  history,
  isLoading,
  onDelete,
}: ResearchHistoryProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        <SkeletonItem />
        <SkeletonItem />
        <SkeletonItem />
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
            <circle
              cx="9"
              cy="9"
              r="6"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M13.5 13.5L17 17"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <p className="text-sm font-medium text-foreground-secondary">
          まだリサーチ履歴はありません
        </p>
        <p className="mt-1 text-xs text-foreground-tertiary">
          クエリを入力してリサーチを実行してください
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {history.map((item) => (
        <HistoryItem key={item.id} item={item} onDelete={onDelete} />
      ))}
    </div>
  )
}
