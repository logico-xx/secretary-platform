import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { Json } from '@/types/database'
import type { Minutes, MinutesMetadata } from '@/types/minutes'

function docToMinutes(doc: {
  id: string
  title: string
  original_content: string | null
  processed_content: string | null
  metadata: Json | null
  created_at: string
}): Minutes {
  const meta = doc.metadata as unknown as MinutesMetadata
  return {
    id: doc.id,
    title: doc.title,
    transcription: doc.original_content ?? '',
    formattedText: doc.processed_content ?? '',
    metadata: meta,
    createdAt: doc.created_at,
    updatedAt:
      (doc.metadata as unknown as Record<string, unknown>)?.updatedAt as
        | string
        | null ?? null,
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
    .eq('type', 'minutes')
    .single()

  if (error || !doc) {
    return NextResponse.json({ error: '議事録が見つかりません' }, { status: 404 })
  }

  return NextResponse.json(docToMinutes(doc))
}

export async function PUT(
  request: NextRequest,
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
  const body: {
    title?: string
    content?: string
    metadata?: Partial<MinutesMetadata>
  } = await request.json()

  // Fetch existing document to merge metadata
  const { data: existing, error: fetchError } = await supabase
    .from('documents')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .eq('type', 'minutes')
    .single()

  if (fetchError || !existing) {
    return NextResponse.json({ error: '議事録が見つかりません' }, { status: 404 })
  }

  const now = new Date().toISOString()
  const existingMeta =
    (existing.metadata as unknown as Record<string, unknown>) ?? {}
  const updatedMeta = {
    ...existingMeta,
    ...body.metadata,
    updatedAt: now,
  } as unknown as Json

  const updatePayload: {
    title?: string
    processed_content?: string
    metadata: Json
  } = { metadata: updatedMeta }

  if (body.title !== undefined) {
    updatePayload.title = body.title
  }
  if (body.content !== undefined) {
    updatePayload.processed_content = body.content
  }

  const { data: doc, error: updateError } = await supabase
    .from('documents')
    .update(updatePayload)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (updateError || !doc) {
    return NextResponse.json(
      { error: updateError?.message ?? '更新に失敗しました' },
      { status: 500 },
    )
  }

  return NextResponse.json(docToMinutes(doc))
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
