import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { ProofreadResult } from '@/types/document'

export async function GET() {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('user_id', user.id)
    .eq('type', 'proofread')
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const results: ProofreadResult[] = (data ?? []).map((doc) => ({
    id: doc.id,
    title: doc.title,
    documentType:
      (doc.metadata as Record<string, string> | null)?.documentType ??
      'general',
    original: doc.original_content ?? '',
    corrected: doc.processed_content ?? '',
    suggestions:
      (doc.metadata as Record<string, unknown> | null)?.suggestions ?? [],
    createdAt: doc.created_at,
  })) as ProofreadResult[]

  return NextResponse.json(results)
}
