import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { Json } from '@/types/database'
import type { ResearchResult, ResearchMetadata } from '@/types/research'

type DocumentRow = {
  id: string
  title: string
  original_content: string | null
  processed_content: string | null
  metadata: Json | null
  created_at: string
}

function docToResearch(doc: DocumentRow): ResearchResult {
  const meta = doc.metadata as unknown as ResearchMetadata
  return {
    id: doc.id,
    query: doc.original_content ?? '',
    optimizedQuery: meta.optimizedQuery ?? '',
    summary: meta.summary,
    sources: meta.sources ?? [],
    searchDate: meta.searchDate ?? doc.created_at,
    createdAt: doc.created_at,
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const { data: doc, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .eq('type', 'research')
    .single()

  if (error || !doc) {
    return NextResponse.json(
      { error: 'リサーチが見つかりません' },
      { status: 404 },
    )
  }

  return NextResponse.json(docToResearch(doc))
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return new NextResponse(null, { status: 204 })
}
