'use client'

import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Alert } from '@/components/ui'
import { ResearchInput } from '@/components/research/ResearchInput'
import { ResearchProgress } from '@/components/research/ResearchProgress'
import { ResearchHistory } from '@/components/research/ResearchHistory'
import { useResearch } from '@/hooks/research/useResearch'
import { useResearchHistory } from '@/hooks/research/useResearchHistory'

export default function ResearchPage() {
  const router = useRouter()
  const { isLoading, error, execute, reset } = useResearch()
  const {
    history,
    isLoading: historyLoading,
    deleteResearch,
    refresh,
  } = useResearchHistory()
  const [localError, setLocalError] = useState<string | null>(null)

  const handleSubmit = useCallback(
    async (query: string) => {
      reset()
      setLocalError(null)

      const result = await execute(query)
      if (result) {
        await refresh()
        router.push(`/dashboard/documents/research/${result.id}`)
      }
    },
    [execute, reset, refresh, router],
  )

  const displayError = error ?? localError

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">リサーチ</h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Perplexity API を活用した AI リサーチアシスタント
        </p>
      </div>

      {/* Error */}
      {displayError && (
        <div className="mb-6">
          <Alert
            type="error"
            title="エラーが発生しました"
            message={displayError}
            dismissible
            onDismiss={() => {
              reset()
              setLocalError(null)
            }}
          />
        </div>
      )}

      {/* Input / Progress card */}
      <section className="card p-6 mb-8">
        {isLoading ? (
          <ResearchProgress isLoading={isLoading} />
        ) : (
          <ResearchInput onSubmit={handleSubmit} disabled={isLoading} />
        )}
      </section>

      {/* History section */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-foreground">
            リサーチ履歴
          </h2>
          <p className="mt-0.5 text-xs text-foreground-tertiary">
            過去のリサーチ結果をクリックして詳細を確認できます
          </p>
        </div>

        <ResearchHistory
          history={history}
          isLoading={historyLoading}
          onDelete={deleteResearch}
        />
      </section>
    </div>
  )
}
