'use client'

import { useRef, useState } from 'react'
import { Badge, Button, Input, Textarea } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { ActionItem, Minutes, MinutesMetadata } from '@/types/minutes'

interface MinutesEditorProps {
  minutes: Minutes
  onSave: (updates: {
    title?: string
    metadata?: Partial<MinutesMetadata>
  }) => Promise<void>
  onCancel: () => void
}

function PlusIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M6 1v10M1 6h10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M1.5 3h9M5 3V2a.5.5 0 0 1 .5-.5h1A.5.5 0 0 1 7 2v1M10 3l-.6 6.3a1 1 0 0 1-1 .9H3.6a1 1 0 0 1-1-.9L2 3"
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
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="2.5" width="13" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5 1v3M11 1v3M1.5 6.5h13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="5.5" cy="10" r="1" fill="currentColor" />
      <circle cx="8" cy="10" r="1" fill="currentColor" />
      <circle cx="10.5" cy="10" r="1" fill="currentColor" />
    </svg>
  )
}

interface DatePickerInputProps {
  label: string
  value: string
  onChange: (value: string) => void
}

function DatePickerInput({ label, value, onChange }: DatePickerInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  function openPicker() {
    try {
      inputRef.current?.showPicker()
    } catch {
      inputRef.current?.focus()
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-foreground-secondary">{label}</span>
      <div className="relative flex items-center">
        <input
          ref={inputRef}
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ colorScheme: 'dark' }}
          className={cn(
            'w-full bg-surface border border-border rounded text-sm text-foreground',
            'px-3.5 py-2.5 pr-10',
            'transition-colors duration-150 outline-none',
            'focus:ring-2 focus:ring-ring/50 focus:border-primary/60',
            'hover:border-border-subtle cursor-pointer',
            '[&::-webkit-calendar-picker-indicator]:opacity-0',
            '[&::-webkit-calendar-picker-indicator]:absolute',
            '[&::-webkit-calendar-picker-indicator]:inset-0',
            '[&::-webkit-calendar-picker-indicator]:w-full',
            '[&::-webkit-calendar-picker-indicator]:h-full',
            '[&::-webkit-calendar-picker-indicator]:cursor-pointer',
          )}
        />
        <button
          type="button"
          onClick={openPicker}
          tabIndex={-1}
          aria-label="カレンダーを開く"
          className={cn(
            'absolute right-2.5 flex items-center justify-center',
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

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-semibold text-foreground-secondary uppercase tracking-wide">
      {children}
    </h3>
  )
}

export function MinutesEditor({ minutes, onSave, onCancel }: MinutesEditorProps) {
  const { metadata } = minutes

  const [title, setTitle] = useState(minutes.title)
  const [meetingDate, setMeetingDate] = useState(
    metadata.meetingDate ? metadata.meetingDate.slice(0, 10) : '',
  )

  // Participants tag input
  const [participants, setParticipants] = useState<string[]>(metadata.participants)
  const [participantInput, setParticipantInput] = useState('')

  // Discussed topics
  const [discussedTopics, setDiscussedTopics] = useState<string[]>(
    metadata.discussedTopics.length > 0 ? metadata.discussedTopics : [''],
  )

  // Decisions
  const [decisions, setDecisions] = useState<string[]>(
    metadata.decisions.length > 0 ? metadata.decisions : [''],
  )

  // Next actions
  const [nextActions, setNextActions] = useState<ActionItem[]>(
    metadata.nextActions.length > 0
      ? metadata.nextActions
      : [{ task: '', assignee: null, dueDate: null }],
  )

  // Summary
  const [summary, setSummary] = useState(metadata.summary)

  const [isSaving, setIsSaving] = useState(false)

  // --- Participants ---
  function addParticipant() {
    const trimmed = participantInput.trim()
    if (!trimmed) return
    setParticipants((prev) => [...prev, trimmed])
    setParticipantInput('')
  }

  function removeParticipant(index: number) {
    setParticipants((prev) => prev.filter((_, i) => i !== index))
  }

  function handleParticipantKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      addParticipant()
    }
  }

  // --- Discussed topics ---
  function updateTopic(index: number, value: string) {
    setDiscussedTopics((prev) => prev.map((t, i) => (i === index ? value : t)))
  }

  function addTopic() {
    setDiscussedTopics((prev) => [...prev, ''])
  }

  function removeTopic(index: number) {
    setDiscussedTopics((prev) => prev.filter((_, i) => i !== index))
  }

  // --- Decisions ---
  function updateDecision(index: number, value: string) {
    setDecisions((prev) => prev.map((d, i) => (i === index ? value : d)))
  }

  function addDecision() {
    setDecisions((prev) => [...prev, ''])
  }

  function removeDecision(index: number) {
    setDecisions((prev) => prev.filter((_, i) => i !== index))
  }

  // --- Next actions ---
  function updateAction(index: number, field: keyof ActionItem, value: string) {
    setNextActions((prev) =>
      prev.map((a, i) =>
        i === index ? { ...a, [field]: value === '' ? null : value } : a,
      ),
    )
  }

  function addAction() {
    setNextActions((prev) => [...prev, { task: '', assignee: null, dueDate: null }])
  }

  function removeAction(index: number) {
    setNextActions((prev) => prev.filter((_, i) => i !== index))
  }

  // --- Save ---
  async function handleSave() {
    setIsSaving(true)
    try {
      const cleanedTopics = discussedTopics.filter((t) => t.trim() !== '')
      const cleanedDecisions = decisions.filter((d) => d.trim() !== '')
      const cleanedActions = nextActions.filter((a) => a.task.trim() !== '')

      await onSave({
        title: title.trim() || minutes.title,
        metadata: {
          meetingDate: meetingDate || null,
          participants,
          discussedTopics: cleanedTopics,
          decisions: cleanedDecisions,
          nextActions: cleanedActions,
          summary,
        },
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div>
        <Input
          label="タイトル"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="議事録タイトル"
        />
      </div>

      {/* Meeting date */}
      <DatePickerInput
        label="会議日時"
        value={meetingDate}
        onChange={setMeetingDate}
      />

      {/* Participants */}
      <div className="flex flex-col gap-2">
        <SectionHeading>参加者</SectionHeading>
        <div className="flex gap-2">
          <Input
            placeholder="参加者名を入力して追加"
            value={participantInput}
            onChange={(e) => setParticipantInput(e.target.value)}
            onKeyDown={handleParticipantKeyDown}
            className="flex-1"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addParticipant}
            leftIcon={<PlusIcon />}
          >
            追加
          </Button>
        </div>
        {participants.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {participants.map((p, i) => (
              <Badge key={i} variant="default" size="sm" removable onRemove={() => removeParticipant(i)}>
                {p}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Discussed topics */}
      <div className="flex flex-col gap-2">
        <SectionHeading>議論内容</SectionHeading>
        {discussedTopics.map((topic, i) => (
          <div key={i} className="flex gap-2 items-start">
            <Textarea
              rows={2}
              value={topic}
              onChange={(e) => updateTopic(i, e.target.value)}
              placeholder={`議論内容 ${i + 1}`}
              className="flex-1"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeTopic(i)}
              className="mt-0.5 shrink-0"
              aria-label="削除"
            >
              <TrashIcon />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addTopic}
          leftIcon={<PlusIcon />}
          className="self-start"
        >
          項目を追加
        </Button>
      </div>

      {/* Decisions */}
      <div className="flex flex-col gap-2">
        <SectionHeading>決定事項</SectionHeading>
        {decisions.map((decision, i) => (
          <div key={i} className="flex gap-2 items-start">
            <Textarea
              rows={2}
              value={decision}
              onChange={(e) => updateDecision(i, e.target.value)}
              placeholder={`決定事項 ${i + 1}`}
              className="flex-1"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeDecision(i)}
              className="mt-0.5 shrink-0"
              aria-label="削除"
            >
              <TrashIcon />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addDecision}
          leftIcon={<PlusIcon />}
          className="self-start"
        >
          項目を追加
        </Button>
      </div>

      {/* Next actions */}
      <div className="flex flex-col gap-2">
        <SectionHeading>ネクストアクション</SectionHeading>
        {nextActions.map((action, i) => (
          <div key={i} className="rounded-lg border border-border bg-surface-secondary p-3 space-y-2">
            <Input
              placeholder="タスク内容"
              value={action.task}
              onChange={(e) => updateAction(i, 'task', e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                placeholder="担当者"
                value={action.assignee ?? ''}
                onChange={(e) => updateAction(i, 'assignee', e.target.value)}
              />
              <DatePickerInput
                label=""
                value={action.dueDate ?? ''}
                onChange={(v) => updateAction(i, 'dueDate', v)}
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeAction(i)}
              leftIcon={<TrashIcon />}
            >
              削除
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addAction}
          leftIcon={<PlusIcon />}
          className="self-start"
        >
          アクションを追加
        </Button>
      </div>

      {/* Summary */}
      <div>
        <Textarea
          label="要約"
          rows={4}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="会議の要約を入力"
        />
      </div>

      {/* Footer actions */}
      <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={onCancel}
          disabled={isSaving}
        >
          キャンセル
        </Button>
        <Button
          type="button"
          variant="primary"
          size="md"
          loading={isSaving}
          onClick={handleSave}
        >
          保存
        </Button>
      </div>
    </div>
  )
}
