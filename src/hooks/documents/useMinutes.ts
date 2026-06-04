'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Minutes } from '@/types/minutes'

export function useMinutes() {
  const [minutes, setMinutes] = useState<Minutes[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchMinutes = useCallback(async (): Promise<void> => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/documents/minutes')
      if (!res.ok) throw new Error(`エラー: ${res.status}`)
      const data: Minutes[] = await res.json()
      setMinutes(data)
    } catch {
      // フェッチ失敗時は空配列のまま維持
    } finally {
      setIsLoading(false)
    }
  }, [])

  const deleteMinutes = useCallback(
    async (id: string): Promise<void> => {
      // Optimistic remove
      setMinutes((prev) => prev.filter((item) => item.id !== id))

      const res = await fetch(`/api/documents/minutes/${id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        // Revert on failure
        await fetchMinutes()
        throw new Error(`削除に失敗しました (${res.status})`)
      }
    },
    [fetchMinutes],
  )

  useEffect(() => {
    fetchMinutes()
  }, [fetchMinutes])

  return { minutes, isLoading, fetchMinutes, deleteMinutes }
}
