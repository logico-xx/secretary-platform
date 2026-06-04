import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { openai } from '@/lib/ai/openai'
import { buildProofreadPrompt } from '@/lib/ai/prompts'
import type { DocumentType, Suggestion } from '@/types/document'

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
  const content: string = body.content
  const documentType: DocumentType = body.documentType ?? 'general'

  if (!content || content.trim().length === 0) {
    return NextResponse.json(
      { error: '文章を入力してください' },
      { status: 400 },
    )
  }

  // OpenAI API 呼び出し
  let corrected = ''
  let suggestions: Omit<Suggestion, 'id'>[] = []

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: buildProofreadPrompt(documentType) },
        {
          role: 'user',
          content: `以下の文章を校正してください：\n\n${content}`,
        },
      ],
      max_tokens: 4096,
    })

    const parsed = JSON.parse(completion.choices[0].message.content ?? '{}')
    corrected = parsed.corrected ?? content
    suggestions = (parsed.suggestions ?? []).map(
      (s: Record<string, string>) => ({
        type: s.type ?? 'style',
        original: s.original ?? '',
        suggested: s.suggested ?? '',
        explanation: s.explanation ?? '',
      }),
    )
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'AI校正に失敗しました。'
    return NextResponse.json({ error: message }, { status: 500 })
  }

  // タイトルは先頭20文字
  const title = content.trim().slice(0, 20) + (content.length > 20 ? '…' : '')

  // Supabase に保存
  const metadata = {
    documentType,
    suggestions: suggestions.map((s, i) => ({ ...s, id: `s${i}` })),
  }

  const { data: doc, error: insertError } = await supabase
    .from('documents')
    .insert({
      user_id: user.id,
      type: 'proofread',
      title,
      original_content: content,
      processed_content: corrected,
      metadata,
    })
    .select()
    .single()

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 })
  }

  return NextResponse.json(
    {
      id: doc.id,
      title: doc.title,
      documentType,
      original: content,
      corrected,
      suggestions: metadata.suggestions as Suggestion[],
      createdAt: doc.created_at,
    },
    { status: 201 },
  )
}
