export type Priority = 'high' | 'medium' | 'low'
export type TaskStatus = 'pending' | 'completed'

export interface Task {
  id: string
  user_id: string
  title: string
  description: string | null
  priority: Priority | null
  due_date: string | null
  status: TaskStatus
  created_at: string
  updated_at: string
}

export interface TaskFilters {
  status?: TaskStatus | 'all'
  priority?: Priority | 'all'
  dueRange?: 'today' | 'week' | 'month' | 'overdue' | 'all'
}

export interface TaskInput {
  title: string
  description?: string
  priority?: Priority
  due_date?: string
}
