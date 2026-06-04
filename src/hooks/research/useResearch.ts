'use client'

import { useState } from 'react'
import type { ResearchResult } from '@/types/research'

export function useResearch() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function execute(query: string): Promise<ResearchResult | null> {
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { message?: string }).message ??
            `サーバーエラーが発生しました (${res.status})`,
        )
      }

      const data: ResearchResult = await res.json()
      return data
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '予期しないエラーが発生しました',
      )
      return null
    } finally {
      setIsLoading(false)
    }
  }

  function reset(): void {
    setError(null)
  }

  return { isLoading, error, execute, reset }
}
