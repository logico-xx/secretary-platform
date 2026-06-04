import { createClient } from './server'
import { TablesInsert, TablesUpdate } from '@/types/database'

export type UserRow = {
  id: string
  email: string
  name: string | null
  google_id: string | null
  created_at: string
  updated_at: string
}

export async function getUserById(id: string): Promise<UserRow | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null
    throw new Error(`Failed to get user: ${error.message}`)
  }

  return data
}

export async function getUserByEmail(email: string): Promise<UserRow | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null
    throw new Error(`Failed to get user by email: ${error.message}`)
  }

  return data
}

export async function createUser(
  payload: TablesInsert<'users'>,
): Promise<UserRow> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('users')
    .insert(payload)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create user: ${error.message}`)
  }

  return data
}

export async function updateUser(
  id: string,
  payload: TablesUpdate<'users'>,
): Promise<UserRow> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('users')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update user: ${error.message}`)
  }

  return data
}

export async function upsertUser(
  payload: TablesInsert<'users'>,
): Promise<UserRow> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('users')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to upsert user: ${error.message}`)
  }

  return data
}
