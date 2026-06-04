'use client'

import { useCallback, useState } from 'react'
import { ProofreadHistory } from '@/components/documents/ProofreadHistory'
import { ProofreadPanel } from '@/components/documents/ProofreadPanel'
import { WritingStyleAnalyzer } from '@/components/documents/WritingStyleAnalyzer'
import { useProofreadHistory } from '@/hooks/documents/useProofreadHistory'
import type { ProofreadResult } from '@/types/document'

export default function ProofreadPage() {
  const { history, isLoading, deleteHistory, refresh } = useProofreadHistory()
  const [restoredContent, setRestoredContent] = useState('')
  // Use a key-counter so re-assigning the same content still triggers the effect
  const [restoreKey, setRestoreKey] = useState(0)
  const [analyzableContent, setAnalyzableContent] = useState('')

  const handleSaved = useCallback(
    (content: string) => {
      refresh()
      setAnalyzableContent(content)
    },
    [refresh],
  )

  const handleRestore = useCallback((result: ProofreadResult) => {
    setRestoredContent(result.original)
    setRestoreKey((k) => k + 1)
    // Scroll to top so the user sees the panel
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">文章校正</h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          AI
          による文章の校正・改善提案。誤字脱字・文法・文体・構成を自動チェックします。
        </p>
      </div>

      {/* Main proofread panel */}
      <section className="card p-6 mb-8">
        <ProofreadPanel
          key={restoreKey}
          onSaved={handleSaved}
          initialContent={restoredContent}
        />
      </section>

      {/* Writing style analysis section */}
      <section className="card p-6 mb-8">
        <WritingStyleAnalyzer currentContent={analyzableContent} />
      </section>

      {/* History section */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-foreground">校正履歴</h2>
          <p className="mt-0.5 text-xs text-foreground-tertiary">
            過去の校正結果をクリックすると元の文章を再ロードできます
          </p>
        </div>

        <ProofreadHistory
          history={history}
          isLoading={isLoading}
          onDelete={deleteHistory}
          onRestore={handleRestore}
        />
      </section>
    </div>
  )
}
