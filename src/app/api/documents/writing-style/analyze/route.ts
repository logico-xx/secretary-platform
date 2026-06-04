import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { openai } from '@/lib/ai/openai'
import { buildStyleAnalysisPrompt } from '@/lib/ai/prompts'
import type { Json } from '@/types/database'
import type { StylePatterns, WritingStyle } from '@/types/document'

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

  if (!content || content.trim().length === 0) {
    return NextResponse.json(
      { error: '文章を入力してください' },
      { status: 400 },
    )
  }

  // OpenAI API 呼び出し
  let stylePatterns: StylePatterns

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: buildStyleAnalysisPrompt() },
        {
          role: 'user',
          content: `以下の文章の文体を分析してください：\n\n${content}`,
        },
      ],
      max_tokens: 1024,
    })

    const parsed = JSON.parse(
      completion.choices[0].message.content ?? '{}',
    ) as Partial<StylePatterns>

    stylePatterns = {
      formalityLevel:
        typeof parsed.formalityLevel === 'number'
          ? Math.min(5, Math.max(1, Math.round(parsed.formalityLevel)))
          : 3,
      sentenceLengthTendency: (['short', 'medium', 'long'] as const).includes(
        parsed.sentenceLengthTendency as 'short' | 'medium' | 'long',
      )
        ? (parsed.sentenceLengthTendency as 'short' | 'medium' | 'long')
        : 'medium',
      characteristics: Array.isArray(parsed.characteristics)
        ? parsed.characteristics
        : [],
      vocabulary: (
        ['casual', 'formal', 'technical', 'mixed'] as const
      ).includes(
        parsed.vocabulary as 'casual' | 'formal' | 'technical' | 'mixed',
      )
        ? (parsed.vocabulary as 'casual' | 'formal' | 'technical' | 'mixed')
        : 'mixed',
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'AI文体分析に失敗しました。'
    return NextResponse.json({ error: message }, { status: 500 })
  }

  // 既存レコードを取得して sample_count を計算
  const { data: existing } = await supabase
    .from('writing_styles')
    .select('sample_count')
    .eq('user_id', user.id)
    .single()

  const newCount = (existing?.sample_count ?? 0) + 1

  const { data, error: upsertError } = await supabase
    .from('writing_styles')
    .upsert(
      {
        user_id: user.id,
        style_patterns: stylePatterns as unknown as Json,
        sample_count: newCount,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    )
    .select()
    .single()

  if (upsertError) {
    return NextResponse.json({ error: upsertError.message }, { status: 500 })
  }

  const writingStyle: WritingStyle = {
    id: data.id,
    formalityLevel: stylePatterns.formalityLevel,
    sentenceLengthTendency: stylePatterns.sentenceLengthTendency,
    characteristics: stylePatterns.characteristics,
    vocabulary: stylePatterns.vocabulary,
    sampleCount: data.sample_count,
    updatedAt: data.updated_at,
  }

  return NextResponse.json(writingStyle, { status: 201 })
}
