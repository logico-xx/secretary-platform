'use client'

import { use, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Alert, Button, Spinner } from '@/components/ui'
import { ResearchResult } from '@/components/research/ResearchResult'
import { SourcesList } from '@/components/research/SourcesList'
import type { ResearchResult as ResearchResultType } from '@/types/research'

interface ResearchDetailPageProps {
  params: Promise<{ id: string }>
}

function BackIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M9 2L4 7l5 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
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

export default function ResearchDetailPage({
  params,
}: ResearchDetailPageProps) {
  const { id } = use(params)
  const router = useRouter()

  const [research, setResearch] = useState<ResearchResultType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    async function load() {
      setIsLoading(true)
      setFetchError(null)
      try {
        const res = await fetch(`/api/research/${id}`)
        if (res.status === 404) throw new Error('リサーチ結果が見つかりません')
        if (!res.ok)
          throw new Error(`データの取得に失敗しました (${res.status})`)
        const data: ResearchResultType = await res.json()
        setResearch(data)
      } catch (err) {
        setFetchError(
          err instanceof Error ? err.message : '予期しないエラーが発生しました',
        )
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [id])

  const handleDeleteConfirm = useCallback(async () => {
    setIsDeleting(true)
    setDeleteError(null)
    try {
      const res = await fetch(`/api/research/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok && res.status !== 204) {
        throw new Error(`削除に失敗しました (${res.status})`)
      }
      router.push('/dashboard/documents/research')
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : '削除に失敗しました')
      setIsDeleting(false)
      setConfirmDelete(false)
    }
  }, [id, router])

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Navigation */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link
          href="/dashboard/documents/research"
          className="inline-flex items-center gap-1.5 text-sm text-foreground-secondary hover:text-foreground transition-colors"
        >
          <BackIcon />
          一覧へ戻る
        </Link>

        {research && (
          <div className="flex items-center gap-2">
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-foreground-secondary">
                  本当に削除しますか？
                </span>
                <Button
                  variant="destructive"
                  size="sm"
                  loading={isDeleting}
                  onClick={handleDeleteConfirm}
                >
                  削除する
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDelete(false)}
                  disabled={isDeleting}
                >
                  キャンセル
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                leftIcon={<TrashIcon />}
                className="text-foreground-tertiary hover:text-destructive"
              >
                削除
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Errors */}
      {deleteError && (
        <Alert
          type="error"
          message={deleteError}
          dismissible
          onDismiss={() => setDeleteError(null)}
          className="mb-4"
        />
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center py-24">
          <Spinner size="md" />
        </div>
      )}

      {/* Error state */}
      {!isLoading && fetchError && (
        <Alert type="error" title="取得エラー" message={fetchError} />
      )}

      {/* Content */}
      {!isLoading && research && (
        <div className="flex flex-col gap-6">
          {/* Query title */}
          <div>
            <h1 className="text-xl font-bold text-foreground">
              {research.query}
            </h1>
          </div>

          {/* Research result */}
          <section className="card p-6">
            <ResearchResult result={research} />
          </section>

          {/* Sources */}
          <section>
            <h2 className="mb-4 text-base font-semibold text-foreground">
              出典
              {research.sources.length > 0 && (
                <span className="ml-2 text-sm font-normal text-foreground-tertiary">
                  ({research.sources.length}件)
                </span>
              )}
            </h2>
            <SourcesList sources={research.sources} />
          </section>
        </div>
      )}
    </div>
  )
}
