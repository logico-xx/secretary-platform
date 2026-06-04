'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { Badge, Button, Input } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { Minutes } from '@/types/minutes'

interface MinutesListProps {
  minutes: Minutes[]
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

function CalendarIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <rect x="1.5" y="2.5" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5 1v3M10 1v3M1.5 6h12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="5" cy="9.5" r="1" fill="currentColor" />
      <circle cx="7.5" cy="9.5" r="1" fill="currentColor" />
      <circle cx="10" cy="9.5" r="1" fill="currentColor" />
    </svg>
  )
}

function DateFilterInput({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  function openPicker() {
    try {
      inputRef.current?.showPicker()
    } catch {
      inputRef.current?.focus()
    }
  }

  return (
    <div className="flex flex-col gap-1.5 flex-1">
      <span className="text-xs font-medium text-foreground-secondary">
        日付で絞り込み
      </span>
      <div className="relative flex items-center">
        <input
          ref={inputRef}
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ colorScheme: 'dark' }}
          className={cn(
            'w-full bg-surface border border-border rounded text-sm text-foreground',
            'px-3.5 py-2.5 pr-10 cursor-pointer transition-colors duration-150',
            'focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-primary/60',
            'hover:border-border-subtle',
            '[&::-webkit-calendar-picker-indicator]:opacity-0',
            '[&::-webkit-calendar-picker-indicator]:absolute',
            '[&::-webkit-calendar-picker-indicator]:inset-0',
            '[&::-webkit-calendar-picker-indicator]:w-full',
            '[&::-webkit-calendar-picker-indicator]:h-full',
            '[&::-webkit-calendar-picker-indicator]:cursor-pointer',
          )}
          aria-label="日付で絞り込み"
        />
        <button
          type="button"
          onClick={openPicker}
          tabIndex={-1}
          aria-label="カレンダーを開く"
          className={cn(
            'absolute right-2 flex items-center justify-center',
            'h-7 w-7 rounded text-foreground-secondary',
            'hover:bg-surface-secondary hover:text-foreground transition-colors duration-150',
          )}
        >
          <CalendarIcon />
        </button>
      </div>
    </div>
  )
}

function SearchIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M9.5 9.5L12.5 12.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function SkeletonItem() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-4">
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/3 animate-pulse rounded bg-surface-secondary" />
        <div className="flex gap-2">
          <div className="h-3 w-20 animate-pulse rounded bg-surface-secondary" />
          <div className="h-3 w-14 animate-pulse rounded bg-surface-secondary" />
          <div className="h-3 w-16 animate-pulse rounded bg-surface-secondary" />
        </div>
      </div>
    </div>
  )
}

function MinutesItem({
  item,
  onDelete,
}: {
  item: Minutes
  onDelete: (id: string) => Promise<void>
}) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    setDeleting(true)
    try {
      await onDelete(item.id)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Link
      href={`/dashboard/documents/minutes/${item.id}`}
      className={cn(
        'group flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-4',
        'transition-colors hover:bg-surface-secondary',
        'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      )}
    >
      <div className="flex-1 min-w-0 space-y-2">
        <p className="truncate text-sm font-medium text-foreground">
          {item.title}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-foreground-tertiary">
            {formatDate(item.createdAt)}
          </span>
          {item.metadata.participants.length > 0 && (
            <Badge variant="default" size="sm">
              {item.metadata.participants.length}名
            </Badge>
          )}
          {item.metadata.nextActions.length > 0 && (
            <Badge variant="primary" size="sm">
              アクション {item.metadata.nextActions.length}件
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
    </Link>
  )
}

export function MinutesList({
  minutes,
  isLoading,
  onDelete,
}: MinutesListProps) {
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('')

  const hasFilter = search !== '' || dateFilter !== ''

  function clearFilters() {
    setSearch('')
    setDateFilter('')
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        <SkeletonItem />
        <SkeletonItem />
        <SkeletonItem />
      </div>
    )
  }

  if (minutes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface py-12 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-secondary text-foreground-tertiary mb-3">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <rect x="3" y="2" width="14" height="16" rx="3" stroke="currentColor" strokeWidth="1.5" />
            <path d="M7 7h6M7 10h6M7 13h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
        <p className="text-sm font-medium text-foreground-secondary">まだ議事録はありません</p>
        <p className="mt-1 text-xs text-foreground-tertiary">
          音声ファイルをアップロードして議事録を生成してください
        </p>
      </div>
    )
  }

  const filtered = minutes.filter((m) => {
    const matchesText =
      search === '' ||
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      (m.metadata.summary ?? '').toLowerCase().includes(search.toLowerCase())

    const itemDate = (m.metadata.meetingDate ?? m.createdAt).slice(0, 10)
    const matchesDate = dateFilter === '' || itemDate === dateFilter

    return matchesText && matchesDate
  })

  return (
    <div className="flex flex-col gap-3">
      {/* Keyword search */}
      <Input
        placeholder="タイトルや要約で検索..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<SearchIcon />}
      />

      {/* Date filter */}
      <div className="flex items-end gap-2">
        <DateFilterInput value={dateFilter} onChange={setDateFilter} />
        {hasFilter && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="mb-0.5">
            クリア
          </Button>
        )}
      </div>

      {/* List */}
      {filtered.length > 0 ? (
        <div className="flex flex-col gap-2">
          {filtered.map((item) => (
            <MinutesItem key={item.id} item={item} onDelete={onDelete} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface py-8 text-center">
          <p className="text-sm font-medium text-foreground-secondary">該当する議事録がありません</p>
          <p className="mt-1 text-xs text-foreground-tertiary">
            条件を変えて検索してください
          </p>
        </div>
      )}
    </div>
  )
}
