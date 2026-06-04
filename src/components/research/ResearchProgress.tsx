'use client'

import { useEffect, useState } from 'react'
import { Spinner } from '@/components/ui'
import { cn } from '@/lib/utils'

const STEPS = [
  'クエリ最適化中...',
  'Web検索実行中...',
  '情報収集中...',
  '要約生成中...',
]

interface ResearchProgressProps {
  isLoading: boolean
}

export function ResearchProgress({ isLoading }: ResearchProgressProps) {
  const [activeStep, setActiveStep] = useState(0)

  useEffect(() => {
    if (!isLoading) {
      setActiveStep(0)
      return
    }

    setActiveStep(0)
    const interval = setInterval(() => {
      setActiveStep((prev) => {
        if (prev >= STEPS.length - 1) return prev
        return prev + 1
      })
    }, 500)

    return () => clearInterval(interval)
  }, [isLoading])

  if (!isLoading) return null

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      <Spinner size="md" className="text-primary" />
      <div className="flex flex-col gap-2 w-full max-w-xs">
        {STEPS.map((step, index) => (
          <div
            key={step}
            className={cn(
              'flex items-center gap-2.5 text-sm transition-all duration-300',
              index === activeStep
                ? 'text-foreground font-medium'
                : index < activeStep
                  ? 'text-foreground-tertiary line-through'
                  : 'text-foreground-tertiary opacity-40',
            )}
          >
            <span
              className={cn(
                'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold border transition-colors duration-300',
                index === activeStep
                  ? 'border-primary bg-primary/20 text-primary'
                  : index < activeStep
                    ? 'border-success/40 bg-success/10 text-success'
                    : 'border-border bg-surface-secondary text-foreground-tertiary',
              )}
            >
              {index < activeStep ? (
                <svg
                  width="8"
                  height="8"
                  viewBox="0 0 8 8"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M1.5 4l2 2 3-3"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                index + 1
              )}
            </span>
            <span>{step}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
