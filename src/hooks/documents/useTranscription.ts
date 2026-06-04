'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

type TranscriptionStatus =
  | 'idle'
  | 'uploading'
  | 'queued'
  | 'processing'
  | 'completed'
  | 'error'

interface TranscribeResponse {
  transcriptId: string
}

interface PollResponse {
  status: 'queued' | 'processing' | 'completed' | 'error'
  text?: string
  error?: string
}

export function useTranscription() {
  const [transcriptId, setTranscriptId] = useState<string | null>(null)
  const [status, setStatus] = useState<TranscriptionStatus>('idle')
  const [transcriptionText, setTranscriptionText] = useState<string | null>(
    null,
  )
  const [error, setError] = useState<string | null>(null)

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const pollStatus = useCallback(
    (id: string): void => {
      clearTimer()

      async function tick() {
        try {
          const res = await fetch(`/api/documents/transcribe/${id}`)
          if (!res.ok) throw new Error(`ポーリングエラー: ${res.status}`)

          const data: PollResponse = await res.json()

          if (data.status === 'completed') {
            setStatus('completed')
            setTranscriptionText(data.text ?? null)
            return
          }

          if (data.status === 'error') {
            setStatus('error')
            setError(data.error ?? '音声認識に失敗しました')
            return
          }

          setStatus(data.status)
          // Continue polling after 3 seconds
          timerRef.current = setTimeout(tick, 3000)
        } catch (err) {
          setStatus('error')
          setError(
            err instanceof Error
              ? err.message
              : '予期しないエラーが発生しました',
          )
        }
      }

      tick()
    },
    [clearTimer],
  )

  const uploadAndTranscribe = useCallback(
    async (file: File): Promise<void> => {
      clearTimer()
      setStatus('uploading')
      setError(null)
      setTranscriptId(null)
      setTranscriptionText(null)

      try {
        const formData = new FormData()
        formData.append('file', file)

        const res = await fetch('/api/documents/transcribe', {
          method: 'POST',
          body: formData,
        })

        if (!res.ok) {
          const body = await res.json().catch(() => ({}))
          throw new Error(
            (body as { message?: string }).message ??
              `アップロードに失敗しました (${res.status})`,
          )
        }

        const data: TranscribeResponse = await res.json()
        setTranscriptId(data.transcriptId)
        setStatus('queued')
        pollStatus(data.transcriptId)
      } catch (err) {
        setStatus('error')
        setError(
          err instanceof Error ? err.message : '予期しないエラーが発生しました',
        )
      }
    },
    [clearTimer, pollStatus],
  )

  const reset = useCallback((): void => {
    clearTimer()
    setTranscriptId(null)
    setStatus('idle')
    setTranscriptionText(null)
    setError(null)
  }, [clearTimer])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimer()
    }
  }, [clearTimer])

  return {
    transcriptId,
    status,
    transcriptionText,
    error,
    uploadAndTranscribe,
    pollStatus,
    reset,
  }
}
