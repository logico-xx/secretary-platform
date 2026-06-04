'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Task } from '@/types/task'

export interface TaskAlerts {
  overdue: Task[]
  upcoming: Task[]
  all: Task[]
  isLoading: boolean
}

export function useTaskAlerts(): TaskAlerts {
  const [alerts, setAlerts] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchAlerts() {
      const supabase = createClient()

      // DB側は UTC タイムスタンプで比較。ローカル2日後の余裕を持って3日後まで取得し、
      // クライアント側でローカル時間ベースに絞り込む
      const upperBound = new Date()
      upperBound.setDate(upperBound.getDate() + 3)

      const { data } = await supabase
        .from('tasks')
        .select('*')
        .eq('status', 'pending')
        .not('due_date', 'is', null)
        .lte('due_date', upperBound.toISOString())
        .order('due_date', { ascending: true })

      // タイムゾーン変換なしで "2日以内" のタスクに絞る（期限切れ含む）
      const twoDaysLater = new Date()
      twoDaysLater.setDate(twoDaysLater.getDate() + 2)
      twoDaysLater.setHours(23, 59, 59, 999)

      const filtered = (data ?? []).filter((task) => {
        if (!task.due_date) return false
        const localStr = (task.due_date as string).includes('T')
          ? (task.due_date as string).slice(0, 19)
          : task.due_date
        const due = new Date(localStr as string)
        return due <= twoDaysLater
      })

      setAlerts(filtered as Task[])
      setIsLoading(false)
    }

    fetchAlerts()
    // 1分ごとに再フェッチして期限切れ・期限間近の変化を反映
    const timer = setInterval(fetchAlerts, 60 * 1000)
    return () => clearInterval(timer)
  }, [])

  const now = new Date()
  const overdue = alerts.filter((t) => {
    if (!t.due_date) return false
    const localStr = t.due_date.includes('T') ? t.due_date.slice(0, 19) : t.due_date
    return new Date(localStr) < now
  })
  const upcoming = alerts.filter((t) => {
    if (!t.due_date) return false
    const localStr = t.due_date.includes('T') ? t.due_date.slice(0, 19) : t.due_date
    return new Date(localStr) >= now
  })

  return { overdue, upcoming, all: alerts, isLoading }
}
