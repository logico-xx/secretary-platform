'use client'

import { useMemo, useState } from 'react'
import { Badge, Button } from '@/components/ui'
import { cn } from '@/lib/utils'
import {
  SUGGESTION_TYPE_LABELS,
  type Suggestion,
  type SuggestionType,
} from '@/types/document'

type SuggestionStatus = 'pending' | 'accepted' | 'rejected'

interface Segment {
  text: string
  highlighted: boolean
}

interface ProofreadResultProps {
  original: string
  corrected: string
  suggestions: Suggestion[]
}

const SUGGESTION_BADGE_VARIANT: Record<
  SuggestionType,
  'destructive' | 'warning' | 'primary' | 'success'
> = {
  spelling: 'destructive',
  grammar: 'warning',
  style: 'primary',
  structure: 'success',
}

function buildSegments(
  text: string,
  suggestions: Suggestion[],
  statuses: Record<string, SuggestionStatus>,
): Segment[] {
  let segments: Segment[] = [{ text, highlighted: false }]

  for (const s of suggestions) {
    if (statuses[s.id] !== 'accepted' || !s.original) continue

    const next: Segment[] = []
    for (const seg of segments) {
      if (seg.highlighted) {
        next.push(seg)
        continue
      }
      const idx = seg.text.indexOf(s.original)
      if (idx === -1) {
        next.push(seg)
        continue
      }
      if (idx > 0) next.push({ text: seg.text.slice(0, idx), highlighted: false })
      next.push({ text: s.suggested, highlighted: true })
      const after = seg.text.slice(idx + s.original.length)
      if (after) next.push({ text: after, highlighted: false })
    }
    segments = next
  }

  return segments
}

function applyAcceptedSuggestions(
  text: string,
  suggestions: Suggestion[],
  statuses: Record<string, SuggestionStatus>,
): string {
  let result = text
  for (const s of suggestions) {
    if (statuses[s.id] === 'accepted' && s.original) {
      result = result.replace(s.original, s.suggested)
    }
  }
  return result
}

interface SuggestionCardProps {
  suggestion: Suggestion
  status: SuggestionStatus
  disabled: boolean
  onAccept: () => void
  onReject: () => void
}

function SuggestionCard({
  suggestion,
  status,
  disabled,
  onAccept,
  onReject,
}: SuggestionCardProps) {
  return (
    <div className="rounded-lg border border-border bg-surface-secondary p-4 space-y-2">
      <div className="flex items-center justify-between">
        <Badge variant={SUGGESTION_BADGE_VARIANT[suggestion.type]} size="sm">
          {SUGGESTION_TYPE_LABELS[suggestion.type]}
        </Badge>
        {status === 'accepted' && (
          <Badge variant="success" size="sm">採用済み</Badge>
        )}
        {status === 'rejected' && (
          <Badge variant="secondary" size="sm">却下済み</Badge>
        )}
      </div>
      <div className="space-y-1">
        <p className="text-sm text-foreground-secondary">
          <span className="font-medium">元: </span>
          <span className="text-destructive">&ldquo;{suggestion.original}&rdquo;</span>
        </p>
        <p className="text-sm">
          <span className="font-medium text-foreground-secondary">→ </span>
          <span className="text-success">&ldquo;{suggestion.suggested}&rdquo;</span>
        </p>
      </div>
      <p className="text-xs text-foreground-tertiary leading-relaxed">
        {suggestion.explanation}
      </p>
      {status === 'pending' && !disabled && (
        <div className="flex gap-2 pt-1">
          <Button variant="primary" size="sm" onClick={onAccept}>
            採用
          </Button>
          <Button variant="outline" size="sm" onClick={onReject}>
            却下
          </Button>
        </div>
      )}
    </div>
  )
}

export function ProofreadResult({
  original,
  suggestions,
}: ProofreadResultProps) {
  const [statuses, setStatuses] = useState<Record<string, SuggestionStatus>>(
    () =>
      Object.fromEntries(
        suggestions.map((s) => [s.id, 'pending' as SuggestionStatus]),
      ),
  )
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [copied, setCopied] = useState(false)

  const finalText = useMemo(
    () => applyAcceptedSuggestions(original, suggestions, statuses),
    [original, suggestions, statuses],
  )

  const segments = useMemo(
    () => buildSegments(original, suggestions, statuses),
    [original, suggestions, statuses],
  )

  const hasAccepted = Object.values(statuses).some((s) => s === 'accepted')

  function accept(id: string) {
    setStatuses((prev) => ({ ...prev, [id]: 'accepted' }))
  }

  function reject(id: string) {
    setStatuses((prev) => ({ ...prev, [id]: 'rejected' }))
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(finalText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-4">
      {/* Corrected text */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-medium text-foreground-secondary">
            校正後テキスト
            {isConfirmed && (
              <span className="ml-2 text-success">（確定済み）</span>
            )}
          </p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={handleCopy}>
              {copied ? 'コピーしました' : 'コピー'}
            </Button>
            {!isConfirmed && hasAccepted && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsConfirmed(true)}
              >
                確定
              </Button>
            )}
          </div>
        </div>
        <div
          className={cn(
            'w-full min-h-[120px] rounded border border-border bg-surface-secondary',
            'px-3.5 py-2.5 text-sm text-foreground leading-relaxed whitespace-pre-wrap',
          )}
        >
          {isConfirmed
            ? finalText
            : segments.map((seg, i) =>
                seg.highlighted ? (
                  <span
                    key={i}
                    className="rounded bg-success/20 text-success px-0.5"
                  >
                    {seg.text}
                  </span>
                ) : (
                  <span key={i}>{seg.text}</span>
                ),
              )}
        </div>
      </div>

      {/* Suggestion summary */}
      {suggestions.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium text-foreground-secondary">
            提案サマリー ({suggestions.length}件)
          </p>
          <div className="space-y-2">
            {suggestions.map((s) => (
              <SuggestionCard
                key={s.id}
                suggestion={s}
                status={statuses[s.id] ?? 'pending'}
                disabled={isConfirmed}
                onAccept={() => accept(s.id)}
                onReject={() => reject(s.id)}
              />
            ))}
          </div>
        </div>
      )}

      {suggestions.length === 0 && (
        <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3">
          <p className="text-sm text-success">
            修正提案はありません。文章は適切です。
          </p>
        </div>
      )}
    </div>
  )
}
