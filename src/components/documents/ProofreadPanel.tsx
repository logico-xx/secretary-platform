'use client'

import { useEffect, useState } from 'react'
import { Alert, Button, Select, Textarea } from '@/components/ui'
import { useProofread } from '@/hooks/documents/useProofread'
import { DOCUMENT_TYPE_LABELS, type DocumentType } from '@/types/document'
import { ProofreadResult } from './ProofreadResult'

interface ProofreadPanelProps {
  onSaved: (content: string) => void
  initialContent?: string
}

const DOCUMENT_TYPE_OPTIONS = Object.entries(DOCUMENT_TYPE_LABELS).map(
  ([value, label]) => ({ value, label }),
)

function ResultSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-4 w-1/3 animate-pulse rounded bg-surface-secondary" />
      <div className="h-24 w-full animate-pulse rounded bg-surface-secondary" />
      <div className="h-4 w-1/4 animate-pulse rounded bg-surface-secondary" />
      <div className="h-16 w-full animate-pulse rounded bg-surface-secondary" />
      <div className="h-16 w-full animate-pulse rounded bg-surface-secondary" />
    </div>
  )
}

export function ProofreadPanel({
  onSaved,
  initialContent = '',
}: ProofreadPanelProps) {
  const [content, setContent] = useState(initialContent)
  const [documentType, setDocumentType] = useState<DocumentType>('general')
  const { isLoading, error, result, proofread, reset } = useProofread()

  // Sync when parent restores content from history
  useEffect(() => {
    if (initialContent) {
      setContent(initialContent)
      reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialContent])

  async function handleSubmit() {
    if (!content.trim()) return
    await proofread(content.trim(), documentType)
    onSaved(content.trim())
  }

  function handleContentChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setContent(e.target.value)
    if (result || error) reset()
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Left column — input */}
      <div className="flex flex-col gap-4">
        <Select
          label="文書タイプ"
          options={DOCUMENT_TYPE_OPTIONS}
          value={documentType}
          onChange={(v) => setDocumentType(v as DocumentType)}
        />

        <Textarea
          label="校正する文章"
          placeholder="ここに校正したい文章を入力してください..."
          value={content}
          onChange={handleContentChange}
          rows={10}
          className="min-h-[200px]"
        />

        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            loading={isLoading}
            disabled={!content.trim()}
          >
            校正する
          </Button>
        </div>
      </div>

      {/* Right column — result */}
      <div className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-foreground">校正結果</h2>

        {error && (
          <Alert
            type="error"
            title="エラー"
            message={error}
            dismissible
            onDismiss={reset}
          />
        )}

        {isLoading && <ResultSkeleton />}

        {!isLoading && !result && !error && (
          <div className="flex min-h-[200px] items-center justify-center rounded-lg border border-border bg-surface-secondary">
            <p className="text-center text-sm text-foreground-tertiary px-6">
              左側に文章を入力して校正を実行してください
            </p>
          </div>
        )}

        {!isLoading && result && (
          <ProofreadResult
            original={result.original}
            corrected={result.corrected}
            suggestions={result.suggestions}
          />
        )}
      </div>
    </div>
  )
}
