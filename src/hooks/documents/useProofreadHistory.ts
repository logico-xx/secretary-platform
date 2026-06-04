'use client'

import { useCallback, useEffect, useState } from 'react'
import type { ProofreadResult } from '@/types/document'

export function useProofreadHistory() {
  const [history, setHistory] = useState<ProofreadResult[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/documents/history')
      if (!res.ok) throw new Error(`エラー: ${res.status}`)
      const data: ProofreadResult[] = await res.json()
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

  const deleteHistory = useCallback(async (id: string): Promise<void> => {
    // Optimistic remove
    setHistory((prev) => prev.filter((item) => item.id !== id))

    const res = await fetch(`/api/documents/history/${id}`, {
      method: 'DELETE',
    })

    if (!res.ok) {
      // Revert on failure
      await refresh()
      throw new Error(`削除に失敗しました (${res.status})`)
    }
  }, [refresh])

  return { history, isLoading, deleteHistory, refresh }
}
