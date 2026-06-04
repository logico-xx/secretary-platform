import { createClient } from './server'
import { Json, TablesInsert, TablesUpdate } from '@/types/database'

export type DocumentRow = {
  id: string
  user_id: string | null
  type: 'proofread' | 'minutes' | 'research' | null
  title: string
  original_content: string | null
  processed_content: string | null
  metadata: Json | null
  created_at: string
}

export type DocumentFilters = {
  type?: 'proofread' | 'minutes' | 'research'
}

export async function getDocumentsByUserId(
  userId: string,
  filters?: DocumentFilters,
): Promise<DocumentRow[]> {
  const supabase = await createClient()

  let query = supabase
    .from('documents')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (filters?.type) {
    query = query.eq('type', filters.type)
  }

  const { data, error } = await query

  if (error) {
    throw new Error(`Failed to get documents: ${error.message}`)
  }

  return data ?? []
}

export async function getDocumentById(id: string): Promise<DocumentRow | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null
    throw new Error(`Failed to get document: ${error.message}`)
  }

  return data
}

export async function createDocument(
  payload: TablesInsert<'documents'>,
): Promise<DocumentRow> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('documents')
    .insert(payload)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create document: ${error.message}`)
  }

  return data
}

export async function updateDocument(
  id: string,
  payload: TablesUpdate<'documents'>,
): Promise<DocumentRow> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('documents')
    .update(payload)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update document: ${error.message}`)
  }

  return data
}

export async function deleteDocument(id: string): Promise<void> {
  const supabase = await createClient()

  const { error } = await supabase.from('documents').delete().eq('id', id)

  if (error) {
    throw new Error(`Failed to delete document: ${error.message}`)
  }
}

export async function updateProcessedContent(
  id: string,
  processedContent: string,
  metadata?: Json,
): Promise<DocumentRow> {
  return updateDocument(id, {
    processed_content: processedContent,
    ...(metadata !== undefined && { metadata }),
  })
}
