'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Task, TaskFilters, TaskInput } from '@/types/task'

const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 }

function toLocalDate(dueDate: string): Date {
  const localStr = dueDate.includes('T') ? dueDate.slice(0, 19) : dueDate
  return new Date(localStr)
}

function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    // 未完了を完了より前に
    if (a.status !== b.status) {
      return a.status === 'pending' ? -1 : 1
    }

    // 期限あり → 残り時間が短い順（期限切れ含む）、期限なしは末尾
    if (a.due_date !== b.due_date) {
      if (!a.due_date) return 1
      if (!b.due_date) return -1
      return toLocalDate(a.due_date).getTime() - toLocalDate(b.due_date).getTime()
    }

    // 期限が同じ場合は優先度順
    const aPri = a.priority !== null ? (PRIORITY_ORDER[a.priority] ?? 3) : 3
    const bPri = b.priority !== null ? (PRIORITY_ORDER[b.priority] ?? 3) : 3
    return aPri - bPri
  })
}

function isInRange(
  dueDate: string | null,
  range: TaskFilters['dueRange'],
): boolean {
  if (!range || range === 'all') return true
  if (!dueDate) return false

  // タイムゾーン変換を避けるため "+00:00"/"Z" を除いてローカル時間として扱う
  const localStr = dueDate.includes('T') ? dueDate.slice(0, 19) : dueDate
  const due = new Date(localStr)
  due.setHours(0, 0, 0, 0)

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  if (range === 'today') return due.getTime() === today.getTime()
  if (range === 'overdue') return due < today
  if (range === 'week') {
    const end = new Date(today)
    end.setDate(end.getDate() + 7)
    return due >= today && due <= end
  }
  if (range === 'month') {
    const end = new Date(today)
    end.setDate(end.getDate() + 30)
    return due >= today && due <= end
  }
  return true
}

function applyFilters(tasks: Task[], filters?: TaskFilters): Task[] {
  if (!filters) return tasks

  return tasks.filter((task) => {
    if (
      filters.status &&
      filters.status !== 'all' &&
      task.status !== filters.status
    ) {
      return false
    }
    if (
      filters.priority &&
      filters.priority !== 'all' &&
      task.priority !== filters.priority
    ) {
      return false
    }
    if (filters.dueRange && filters.dueRange !== 'all') {
      return isInRange(task.due_date, filters.dueRange)
    }
    return true
  })
}

export function useTasks(filters?: TaskFilters) {
  const [allTasks, setAllTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    const supabase = createClient()

    const { data, error: fetchError } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setAllTasks((data ?? []) as Task[])
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const tasks = sortTasks(applyFilters(allTasks, filters))

  const createTask = useCallback(async (input: TaskInput): Promise<void> => {
    const supabase = createClient()
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) throw new Error('Not authenticated')

    const { data, error: insertError } = await supabase
      .from('tasks')
      .insert({
        title: input.title,
        description: input.description ?? null,
        priority: input.priority ?? null,
        due_date: input.due_date ?? null,
        status: 'pending',
        user_id: userData.user.id,
      })
      .select()
      .single()

    if (insertError) throw new Error(insertError.message)
    setAllTasks((prev) => [data as Task, ...prev])
  }, [])

  const updateTask = useCallback(
    async (id: string, input: Partial<TaskInput>): Promise<void> => {
      const supabase = createClient()
      const { data, error: updateError } = await supabase
        .from('tasks')
        .update({ ...input, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (updateError) throw new Error(updateError.message)
      setAllTasks((prev) => prev.map((t) => (t.id === id ? (data as Task) : t)))
    },
    [],
  )

  const deleteTask = useCallback(
    async (id: string): Promise<void> => {
      // Optimistically remove before DB call
      setAllTasks((prev) => prev.filter((t) => t.id !== id))

      const supabase = createClient()
      const { error: deleteError } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id)

      if (deleteError) {
        // Re-fetch on failure to restore consistent state
        await fetchTasks()
        throw new Error(deleteError.message)
      }
    },
    [fetchTasks],
  )

  const toggleStatus = useCallback(
    async (id: string): Promise<void> => {
      const task = allTasks.find((t) => t.id === id)
      if (!task) return

      const newStatus = task.status === 'pending' ? 'completed' : 'pending'

      // Optimistic update
      setAllTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t)),
      )

      const supabase = createClient()
      const { error: updateError } = await supabase
        .from('tasks')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', id)

      if (updateError) {
        // Revert on failure
        setAllTasks((prev) =>
          prev.map((t) => (t.id === id ? { ...t, status: task.status } : t)),
        )
        throw new Error(updateError.message)
      }
    },
    [allTasks],
  )

  return {
    tasks,
    isLoading,
    error,
    createTask,
    updateTask,
    deleteTask,
    toggleStatus,
    refresh: fetchTasks,
  }
}
