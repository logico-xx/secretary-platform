import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { openai } from '@/lib/ai/openai'
import { buildMinutesPrompt } from '@/lib/ai/prompts'
import type { Json } from '@/types/database'
import type { Minutes, MinutesMetadata, ActionItem } from '@/types/minutes'

function buildProcessedContent(
  title: string,
  metadata: MinutesMetadata,
): string {
  const lines: string[] = []

  lines.push(`【会議タイトル】${title}`)

  if (metadata.meetingDate) {
    lines.push(`【日時】${metadata.meetingDate}`)
  }

  if (metadata.participants.length > 0) {
    lines.push(`【参加者】${metadata.participants.join('、')}`)
  }

  lines.push('')

  if (metadata.discussedTopics.length > 0) {
    lines.push('■ 議論内容')
    for (const topic of metadata.discussedTopics) {
      lines.push(`・${topic}`)
    }
    lines.push('')
  }

  if (metadata.decisions.length > 0) {
    lines.push('■ 決定事項')
    for (const decision of metadata.decisions) {
      lines.push(`・${decision}`)
    }
    lines.push('')
  }

  if (metadata.nextActions.length > 0) {
    lines.push('■ ネクストアクション')
    for (const action of metadata.nextActions) {
      const parts: string[] = []
      if (action.assignee) parts.push(`担当: ${action.assignee}`)
      if (action.dueDate) parts.push(`期限: ${action.dueDate}`)
      const suffix = parts.length > 0 ? `（${parts.join('、')}）` : ''
      lines.push(`・${action.task}${suffix}`)
    }
    lines.push('')
  }

  if (metadata.summary) {
    lines.push('■ サマリー')
    lines.push(metadata.summary)
  }

  return lines.join('\n')
}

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
    updatedAt: (doc.metadata as unknown as Record<string, unknown>)
      ?.updatedAt as string | null ?? null,
  }
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const transcriptId: string = body.transcriptId
  const transcriptionText: string = body.transcriptionText
  const meetingTitle: string | undefined = body.meetingTitle

  if (!transcriptId || typeof transcriptId !== 'string') {
    return NextResponse.json(
      { error: 'transcriptId が必要です' },
      { status: 400 },
    )
  }

  if (!transcriptionText || transcriptionText.trim().length === 0) {
    return NextResponse.json(
      { error: 'transcriptionText が必要です' },
      { status: 400 },
    )
  }

  let parsed: Record<string, unknown>
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: buildMinutesPrompt() },
        {
          role: 'user',
          content: `以下の会議の文字起こしから議事録を生成してください：\n\n${transcriptionText}`,
        },
      ],
      max_tokens: 4096,
    })
    parsed = JSON.parse(completion.choices[0].message.content ?? '{}')
  } catch (err) {
    const message =
      err instanceof Error ? err.message : '議事録の生成に失敗しました'
    return NextResponse.json({ error: message }, { status: 500 })
  }

  const aiTitle = (parsed.title as string | undefined) ?? '会議議事録'
  const title = meetingTitle?.trim() ? meetingTitle.trim() : aiTitle

  const nextActions: ActionItem[] = (
    (parsed.nextActions as unknown[]) ?? []
  ).map((a) => {
    const action = a as Record<string, unknown>
    return {
      task: (action.task as string | undefined) ?? '',
      assignee: (action.assignee as string | null | undefined) ?? null,
      dueDate: (action.dueDate as string | null | undefined) ?? null,
    }
  })

  const metadata: MinutesMetadata = {
    transcriptId,
    meetingDate: (parsed.meetingDate as string | null | undefined) ?? null,
    participants: (parsed.participants as string[] | undefined) ?? [],
    discussedTopics: (parsed.discussedTopics as string[] | undefined) ?? [],
    decisions: (parsed.decisions as string[] | undefined) ?? [],
    nextActions,
    summary: (parsed.summary as string | undefined) ?? '',
  }

  const processedContent = buildProcessedContent(title, metadata)

  const { data: doc, error: insertError } = await supabase
    .from('documents')
    .insert({
      user_id: user.id,
      type: 'minutes',
      title,
      original_content: transcriptionText,
      processed_content: processedContent,
      metadata: metadata as unknown as Json,
    })
    .select()
    .single()

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 })
  }

  return NextResponse.json(docToMinutes(doc), { status: 201 })
}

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
    .eq('type', 'minutes')
    .order('created_at', { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const minutes: Minutes[] = (data ?? []).map(docToMinutes)

  return NextResponse.json(minutes)
}
