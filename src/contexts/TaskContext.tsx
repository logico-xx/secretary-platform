'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { useTasks } from '@/hooks/tasks/useTasks'
import type { Task, TaskFilters, TaskInput } from '@/types/task'

interface TaskContextType {
  tasks: Task[]
  isLoading: boolean
  error: string | null
  filters: TaskFilters
  setFilters: (filters: TaskFilters) => void
  createTask: (input: TaskInput) => Promise<void>
  updateTask: (id: string, input: Partial<TaskInput>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  toggleStatus: (id: string) => Promise<void>
  refresh: () => Promise<void>
}

const TaskContext = createContext<TaskContextType | undefined>(undefined)

interface TaskProviderProps {
  children: ReactNode
  filters: TaskFilters
  setFilters: (filters: TaskFilters) => void
}

export function TaskProvider({
  children,
  filters,
  setFilters,
}: TaskProviderProps) {
  const hook = useTasks(filters)

  return (
    <TaskContext.Provider value={{ ...hook, filters, setFilters }}>
      {children}
    </TaskContext.Provider>
  )
}

export function useTaskContext(): TaskContextType {
  const ctx = useContext(TaskContext)
  if (!ctx) {
    throw new Error('useTaskContext must be used within a TaskProvider')
  }
  return ctx
}
