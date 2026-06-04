'use client'

import { useEffect } from 'react'
import { Spinner } from '@/components/ui'
import { cn } from '@/lib/utils'

type ProgressStatus =
  | 'idle'
  | 'uploading'
  | 'queued'
  | 'processing'
  | 'generating_minutes'
  | 'completed'
  | 'error'

interface TranscriptionProgressProps {
  status: string
  onComplete?: () => void
}

interface Step {
  id: string
  label: string
  activeStatuses: ProgressStatus[]
  completedStatuses: ProgressStatus[]
}

const STEPS: Step[] = [
  {
    id: 'upload',
    label: 'ファイルアップロード',
    activeStatuses: ['uploading'],
    completedStatuses: [
      'queued',
      'processing',
      'generating_minutes',
      'completed',
    ],
  },
  {
    id: 'transcribe',
    label: '音声認識処理中',
    activeStatuses: ['queued', 'processing'],
    completedStatuses: ['generating_minutes', 'completed'],
  },
  {
    id: 'generate',
    label: '議事録生成中',
    activeStatuses: ['generating_minutes'],
    completedStatuses: ['completed'],
  },
  {
    id: 'done',
    label: '完了',
    activeStatuses: [],
    completedStatuses: ['completed'],
  },
]

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 7l3 3 6-6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

type StepState = 'pending' | 'active' | 'completed'

function StepIcon({ state }: { state: StepState }) {
  if (state === 'completed') {
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-success/20 text-success shrink-0">
        <CheckIcon />
      </span>
    )
  }
  if (state === 'active') {
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-primary shrink-0">
        <Spinner size="xs" />
      </span>
    )
  }
  return (
    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-surface-secondary text-foreground-tertiary shrink-0">
      <span className="h-2 w-2 rounded-full bg-current opacity-40" />
    </span>
  )
}

export function TranscriptionProgress({
  status,
  onComplete,
}: TranscriptionProgressProps) {
  const currentStatus = status as ProgressStatus

  useEffect(() => {
    if (currentStatus === 'completed') {
      onComplete?.()
    }
  }, [currentStatus, onComplete])

  const isVisible = currentStatus !== 'idle' && currentStatus !== 'error'

  if (!isVisible) return null

  return (
    <div className="rounded-xl border border-border bg-surface px-5 py-5">
      <p className="mb-4 text-sm font-semibold text-foreground">処理状況</p>
      <ol className="flex flex-col gap-3" aria-label="処理ステップ">
        {STEPS.map((step, index) => {
          const isActive = (step.activeStatuses as string[]).includes(
            currentStatus,
          )
          const isCompleted = (step.completedStatuses as string[]).includes(
            currentStatus,
          )
          const state: StepState = isCompleted
            ? 'completed'
            : isActive
              ? 'active'
              : 'pending'

          return (
            <li key={step.id} className="flex items-center gap-3">
              {/* Connector line above (except first) */}
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute ml-3 -translate-y-4 w-0.5 h-3',
                    isCompleted || isActive ? 'bg-primary/30' : 'bg-border',
                  )}
                />
              )}
              <StepIcon state={state} />
              <span
                className={cn(
                  'text-sm',
                  state === 'completed' && 'text-foreground',
                  state === 'active' && 'font-medium text-foreground',
                  state === 'pending' && 'text-foreground-tertiary',
                )}
              >
                {step.label}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
