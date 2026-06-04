'use client'

import { useCallback, useEffect, useState } from 'react'
import type { ResearchResult } from '@/types/research'

export function useResearchHistory() {
  const [history, setHistory] = useState<ResearchResult[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/research')
      if (!res.ok) throw new Error(`エラー: ${res.status}`)
      const data: ResearchResult[] = await res.json()
      setHistory(data)
    } catch {
      // フェッチ失敗時は空配列のまま維持
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const deleteResearch = useCallback(
    async (id: string): Promise<void> => {
      // Optimistic delete
      setHistory((prev) => prev.filter((item) => item.id !== id))

      const res = await fetch(`/api/research/${id}`, {
        method: 'DELETE',
      })

      if (!res.ok && res.status !== 204) {
        // Revert on failure
        await refresh()
        throw new Error(`削除に失敗しました (${res.status})`)
      }
    },
    [refresh],
  )

  return { history, isLoading, refresh, deleteResearch }
}
