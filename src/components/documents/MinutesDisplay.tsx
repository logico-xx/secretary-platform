'use client'

import { useCallback, useState } from 'react'
import { Alert, Badge, Button } from '@/components/ui'
import { MinutesEditor } from '@/components/documents/MinutesEditor'
import { cn } from '@/lib/utils'
import type { Minutes, MinutesMetadata } from '@/types/minutes'

interface MinutesDisplayProps {
  minutes: Minutes
  onUpdate: (updates: {
    title?: string
    metadata?: Partial<MinutesMetadata>
  }) => Promise<void>
}

function formatDate(iso: string | null): string {
  if (!iso) return '日時不明'
  const d = new Date(iso)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${yyyy}/${mm}/${dd} ${hh}:${min}`
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-3 text-sm font-semibold text-foreground-secondary uppercase tracking-wide">
      {children}
    </h3>
  )
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-success mt-0.5"
    >
      <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M4 7l2 2 4-4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="4.5"
        y="4.5"
        width="7"
        height="7"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M9.5 4.5V3a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v5.5a1 1 0 0 0 1 1H4.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={cn('transition-transform duration-200', open && 'rotate-180')}
    >
      <path
        d="M3 5l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function EditIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8.5 1.5l2 2L4 10H2v-2L8.5 1.5z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function MinutesDisplay({ minutes, onUpdate }: MinutesDisplayProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [copySuccess, setCopySuccess] = useState(false)
  const [transcriptionOpen, setTranscriptionOpen] = useState(false)
  const [editError, setEditError] = useState<string | null>(null)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(minutes.formattedText)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
    } catch {
      // clipboard API unavailable
    }
  }, [minutes.formattedText])

  const handleSave = useCallback(
    async (updates: {
      title?: string
      metadata?: Partial<MinutesMetadata>
    }) => {
      setEditError(null)
      try {
        await onUpdate(updates)
        setIsEditing(false)
      } catch (err) {
        setEditError(
          err instanceof Error ? err.message : '保存に失敗しました',
        )
        throw err
      }
    },
    [onUpdate],
  )

  const { metadata } = minutes

  // Editing mode
  if (isEditing) {
    return (
      <div className="flex flex-col gap-4">
        {editError && (
          <Alert
            type="error"
            message={editError}
            dismissible
            onDismiss={() => setEditError(null)}
          />
        )}
        <MinutesEditor
          minutes={minutes}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    )
  }

  // Display mode
  return (
    <div className="flex flex-col gap-6">
      {/* Header: title + action buttons */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold text-foreground">{minutes.title}</h2>

          {/* Meta info */}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-foreground-tertiary">
            <span>{formatDate(metadata.meetingDate)}</span>
            {metadata.participants.length > 0 && (
              <span>{metadata.participants.length}名参加</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(true)}
            leftIcon={<EditIcon />}
          >
            編集
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            leftIcon={<CopyIcon />}
          >
            {copySuccess ? 'コピー済み' : 'コピー'}
          </Button>
        </div>
      </div>

      {copySuccess && (
        <Alert
          type="success"
          message="議事録をクリップボードにコピーしました"
        />
      )}

      {/* Participants */}
      {metadata.participants.length > 0 && (
        <div>
          <SectionHeading>参加者</SectionHeading>
          <div className="flex flex-wrap gap-1.5">
            {metadata.participants.map((p, i) => (
              <Badge key={i} variant="default" size="sm">
                {p}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Discussed topics */}
      {metadata.discussedTopics.length > 0 && (
        <div>
          <SectionHeading>議論内容</SectionHeading>
          <ul className="flex flex-col gap-1.5">
            {metadata.discussedTopics.map((topic, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-foreground"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                {topic}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Decisions */}
      {metadata.decisions.length > 0 && (
        <div>
          <SectionHeading>決定事項</SectionHeading>
          <ul className="flex flex-col gap-1.5">
            {metadata.decisions.map((decision, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-foreground"
              >
                <CheckIcon />
                {decision}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Next actions */}
      {metadata.nextActions.length > 0 && (
        <div>
          <SectionHeading>ネクストアクション</SectionHeading>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {metadata.nextActions.map((action, i) => (
              <div
                key={i}
                className="rounded-lg border border-border bg-surface-secondary p-3 flex flex-col gap-1.5"
              >
                <p className="text-sm font-medium text-foreground">
                  {action.task}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {action.assignee && (
                    <Badge variant="primary" size="sm">
                      {action.assignee}
                    </Badge>
                  )}
                  {action.dueDate && (
                    <span className="text-xs text-foreground-tertiary">
                      期限: {action.dueDate}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      {metadata.summary && (
        <div>
          <SectionHeading>要約</SectionHeading>
          <p className="text-sm leading-relaxed text-foreground">
            {metadata.summary}
          </p>
        </div>
      )}

      {/* Transcription accordion */}
      <div className="rounded-lg border border-border overflow-hidden">
        <button
          type="button"
          onClick={() => setTranscriptionOpen((v) => !v)}
          className={cn(
            'flex w-full items-center justify-between px-4 py-3',
            'text-sm font-medium text-foreground-secondary',
            'hover:bg-surface-secondary transition-colors duration-150',
          )}
          aria-expanded={transcriptionOpen}
        >
          <span>文字起こし原文</span>
          <ChevronIcon open={transcriptionOpen} />
        </button>
        {transcriptionOpen && (
          <div className="border-t border-border bg-surface-secondary px-4 py-4">
            <p className="whitespace-pre-wrap text-xs leading-relaxed text-foreground-secondary font-mono">
              {minutes.transcription}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
