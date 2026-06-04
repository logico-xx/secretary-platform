'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Alert, Button, Card } from '@/components/ui'
import { AudioUploader } from '@/components/documents/AudioUploader'
import { TranscriptionProgress } from '@/components/documents/TranscriptionProgress'
import { MinutesList } from '@/components/documents/MinutesList'
import { useTranscription } from '@/hooks/documents/useTranscription'
import { useMinutes } from '@/hooks/documents/useMinutes'
import type { Minutes } from '@/types/minutes'

export default function MinutesPage() {
  const router = useRouter()
  const { minutes, isLoading, fetchMinutes, deleteMinutes } = useMinutes()
  const {
    transcriptId,
    status,
    transcriptionText,
    error: transcriptionError,
    uploadAndTranscribe,
    reset: resetTranscription,
  } = useTranscription()

  const [generatingMinutes, setGeneratingMinutes] = useState(false)
  const [minutesError, setMinutesError] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const hasGeneratedRef = useRef(false)

  // Derive a combined status for TranscriptionProgress
  const progressStatus = generatingMinutes ? 'generating_minutes' : status

  const isProcessing =
    status === 'uploading' ||
    status === 'queued' ||
    status === 'processing' ||
    generatingMinutes

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file)
    setMinutesError(null)
    hasGeneratedRef.current = false
  }, [])

  const handleStart = useCallback(async () => {
    if (!selectedFile) return
    hasGeneratedRef.current = false
    setMinutesError(null)
    await uploadAndTranscribe(selectedFile)
  }, [selectedFile, uploadAndTranscribe])

  // When transcription completes, generate minutes
  useEffect(() => {
    if (
      status === 'completed' &&
      transcriptId &&
      transcriptionText &&
      !hasGeneratedRef.current &&
      !generatingMinutes
    ) {
      hasGeneratedRef.current = true

      async function generateMinutes() {
        setGeneratingMinutes(true)
        setMinutesError(null)
        try {
          const res = await fetch('/api/documents/minutes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              transcriptId,
              transcriptionText,
              meetingTitle:
                selectedFile?.name.replace(/\.[^.]+$/, '') ?? undefined,
            }),
          })

          if (!res.ok) {
            const body = await res.json().catch(() => ({}))
            throw new Error(
              (body as { message?: string }).message ??
                `議事録の生成に失敗しました (${res.status})`,
            )
          }

          const created: Minutes = await res.json()
          await fetchMinutes()
          router.push(`/dashboard/documents/minutes/${created.id}`)
        } catch (err) {
          setMinutesError(
            err instanceof Error
              ? err.message
              : '予期しないエラーが発生しました',
          )
          setGeneratingMinutes(false)
        }
      }

      generateMinutes()
    }
  }, [
    status,
    transcriptId,
    transcriptionText,
    generatingMinutes,
    selectedFile,
    fetchMinutes,
    router,
  ])

  function handleReset() {
    resetTranscription()
    setSelectedFile(null)
    setMinutesError(null)
    setGeneratingMinutes(false)
    hasGeneratedRef.current = false
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">議事録</h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          音声ファイルから自動で議事録を生成します
        </p>
      </div>

      {/* Upload card */}
      <Card className="mb-8 p-6">
        <h2 className="mb-4 text-base font-semibold text-foreground">
          音声ファイルをアップロード
        </h2>

        <AudioUploader
          onFileSelect={handleFileSelect}
          disabled={isProcessing}
        />

        {/* Errors */}
        {(transcriptionError || minutesError) && (
          <Alert
            type="error"
            title="エラーが発生しました"
            message={transcriptionError ?? minutesError ?? ''}
            dismissible
            onDismiss={handleReset}
            className="mt-4"
          />
        )}

        {/* Progress */}
        {progressStatus !== 'idle' && progressStatus !== 'error' && (
          <div className="mt-4">
            <TranscriptionProgress status={progressStatus} />
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex items-center justify-between gap-3">
          {(isProcessing || status === 'completed' || minutesError) && (
            <Button variant="ghost" size="sm" onClick={handleReset}>
              リセット
            </Button>
          )}
          <div className="ml-auto">
            <Button
              onClick={handleStart}
              disabled={!selectedFile || isProcessing}
              loading={isProcessing}
            >
              {isProcessing ? '処理中...' : '議事録を生成'}
            </Button>
          </div>
        </div>
      </Card>

      {/* History */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-foreground">議事録一覧</h2>
          <p className="mt-0.5 text-xs text-foreground-tertiary">
            クリックすると詳細を確認できます
          </p>
        </div>
        <MinutesList
          minutes={minutes}
          isLoading={isLoading}
          onDelete={deleteMinutes}
        />
      </section>
    </div>
  )
}
