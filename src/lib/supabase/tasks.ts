import { createClient } from './server'
import { TablesInsert, TablesUpdate } from '@/types/database'

export type TaskRow = {
  id: string
  user_id: string | null
  title: string
  description: string | null
  priority: 'high' | 'medium' | 'low' | null
  due_date: string | null
  status: 'pending' | 'completed'
  created_at: string
  updated_at: string
}

export type TaskFilters = {
  status?: 'pending' | 'completed'
  priority?: 'high' | 'medium' | 'low'
}

export async function getTasksByUserId(
  userId: string,
  filters?: TaskFilters,
): Promise<TaskRow[]> {
  const supabase = await createClient()

  let query = supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (filters?.status) {
    query = query.eq('status', filters.status)
  }

  if (filters?.priority) {
    query = query.eq('priority', filters.priority)
  }

  const { data, error } = await query

  if (error) {
    throw new Error(`Failed to get tasks: ${error.message}`)
  }

  return data ?? []
}

export async function getTaskById(id: string): Promise<TaskRow | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null
    throw new Error(`Failed to get task: ${error.message}`)
  }

  return data
}

export async function createTask(
  payload: TablesInsert<'tasks'>,
): Promise<TaskRow> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('tasks')
    .insert(payload)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create task: ${error.message}`)
  }

  return data
}

export async function updateTask(
  id: string,
  payload: TablesUpdate<'tasks'>,
): Promise<TaskRow> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('tasks')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update task: ${error.message}`)
  }

  return data
}

export async function deleteTask(id: string): Promise<void> {
  const supabase = await createClient()

  const { error } = await supabase.from('tasks').delete().eq('id', id)

  if (error) {
    throw new Error(`Failed to delete task: ${error.message}`)
  }
}

export async function completeTask(id: string): Promise<TaskRow> {
  return updateTask(id, { status: 'completed' })
}
