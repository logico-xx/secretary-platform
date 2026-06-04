'use client'

import { useCallback, useEffect, useState } from 'react'
import type { WritingStyle } from '@/types/document'

export function useWritingStyle() {
  const [writingStyle, setWritingStyle] = useState<WritingStyle | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStyle = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/documents/writing-style')
      if (res.status === 404) {
        setWritingStyle(null)
        return
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { message?: string }).message ??
            `サーバーエラーが発生しました (${res.status})`,
        )
      }
      const data: WritingStyle | null = await res.json()
      setWritingStyle(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '予期しないエラーが発生しました',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  const analyzeStyle = useCallback(async (content: string): Promise<void> => {
    setIsAnalyzing(true)
    setError(null)
    try {
      const res = await fetch('/api/documents/writing-style/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { message?: string }).message ??
            `分析中にエラーが発生しました (${res.status})`,
        )
      }
      const data: WritingStyle = await res.json()
      setWritingStyle(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '予期しないエラーが発生しました',
      )
    } finally {
      setIsAnalyzing(false)
    }
  }, [])

  useEffect(() => {
    fetchStyle()
  }, [fetchStyle])

  return {
    writingStyle,
    isLoading,
    isAnalyzing,
    error,
    fetchStyle,
    analyzeStyle,
  }
}
