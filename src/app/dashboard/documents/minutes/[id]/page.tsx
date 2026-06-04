'use client'

import { useCallback, useEffect, useState } from 'react'
import { use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Alert, Button, Spinner } from '@/components/ui'
import { MinutesDisplay } from '@/components/documents/MinutesDisplay'
import { MinutesExporter } from '@/components/documents/MinutesExporter'
import type { Minutes, MinutesMetadata } from '@/types/minutes'

interface MinutesDetailPageProps {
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

export default function MinutesDetailPage({ params }: MinutesDetailPageProps) {
  const { id } = use(params)
  const router = useRouter()

  const [minutes, setMinutes] = useState<Minutes | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [updateError, setUpdateError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      setIsLoading(true)
      setFetchError(null)
      try {
        const res = await fetch(`/api/documents/minutes/${id}`)
        if (res.status === 404) throw new Error('議事録が見つかりません')
        if (!res.ok)
          throw new Error(`データの取得に失敗しました (${res.status})`)
        const data: Minutes = await res.json()
        setMinutes(data)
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

  const handleUpdate = useCallback(
    async (updates: {
      title?: string
      metadata?: Partial<MinutesMetadata>
    }): Promise<void> => {
      setUpdateError(null)
      const res = await fetch(`/api/documents/minutes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { message?: string }).message ??
            `更新に失敗しました (${res.status})`,
        )
      }
      const updated: Minutes = await res.json()
      setMinutes(updated)
    },
    [id],
  )

  const handleDeleteConfirm = useCallback(async () => {
    setIsDeleting(true)
    setDeleteError(null)
    try {
      const res = await fetch(`/api/documents/minutes/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok && res.status !== 204) {
        throw new Error(`削除に失敗しました (${res.status})`)
      }
      router.push('/dashboard/documents/minutes')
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
          href="/dashboard/documents/minutes"
          className="inline-flex items-center gap-1.5 text-sm text-foreground-secondary hover:text-foreground transition-colors"
        >
          <BackIcon />
          一覧へ戻る
        </Link>

        {minutes && (
          <div className="flex items-center gap-2">
            <MinutesExporter minutes={minutes} />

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
                className="text-destructive hover:text-destructive"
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
      {updateError && (
        <Alert
          type="error"
          message={updateError}
          dismissible
          onDismiss={() => setUpdateError(null)}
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
      {!isLoading && minutes && (
        <div className="card p-6">
          <MinutesDisplay minutes={minutes} onUpdate={handleUpdate} />
        </div>
      )}
    </div>
  )
}
