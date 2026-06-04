import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { openai } from '@/lib/ai/openai'
import { searchWithPerplexity } from '@/lib/ai/perplexity'
import {
  buildQueryOptimizePrompt,
  buildResearchStructurePrompt,
} from '@/lib/ai/prompts'
import type { Json } from '@/types/database'
import type {
  ResearchResult,
  ResearchMetadata,
  ResearchSummary,
  ResearchSource,
} from '@/types/research'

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
  const query: string = body.query

  if (!query || typeof query !== 'string' || query.trim().length === 0) {
    return NextResponse.json({ error: 'query が必要です' }, { status: 400 })
  }

  // Step 1: OpenAI でクエリ最適化
  let optimizedQuery: string
  try {
    const optimizeCompletion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: buildQueryOptimizePrompt() },
        { role: 'user', content: query },
      ],
      max_tokens: 256,
    })
    const optimizeParsed = JSON.parse(
      optimizeCompletion.choices[0].message.content ?? '{}',
    ) as Record<string, unknown>
    optimizedQuery =
      (optimizeParsed.optimizedQuery as string | undefined) ?? query
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'クエリ最適化に失敗しました'
    return NextResponse.json({ error: message }, { status: 500 })
  }

  // Step 2: Perplexity で検索
  let rawText: string
  let citations: string[]
  try {
    const perplexityResult = await searchWithPerplexity(optimizedQuery)
    rawText = perplexityResult.rawText
    citations = perplexityResult.citations
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'リサーチ検索に失敗しました'
    return NextResponse.json({ error: message }, { status: 500 })
  }

  // Step 3: OpenAI で結果を構造化
  let summary: ResearchSummary
  let sources: ResearchSource[]
  try {
    const structureCompletion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: buildResearchStructurePrompt() },
        {
          role: 'user',
          content: `検索結果:\n${rawText}\n\n出典URL:\n${citations.join('\n')}`,
        },
      ],
      max_tokens: 4096,
    })
    const structureParsed = JSON.parse(
      structureCompletion.choices[0].message.content ?? '{}',
    ) as Record<string, unknown>

    summary = {
      overview: (structureParsed.overview as string | undefined) ?? '',
      keyPoints: (structureParsed.keyPoints as string[] | undefined) ?? [],
      details: (structureParsed.details as string | undefined) ?? '',
      relatedTopics:
        (structureParsed.relatedTopics as string[] | undefined) ?? [],
    }

    sources = ((structureParsed.sources as unknown[] | undefined) ?? []).map(
      (s) => {
        const src = s as Record<string, unknown>
        return {
          url: (src.url as string | undefined) ?? '',
          title: (src.title as string | undefined) ?? '',
          excerpt: (src.excerpt as string | undefined) ?? '',
          publishedDate:
            (src.publishedDate as string | null | undefined) ?? null,
        }
      },
    )
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'リサーチ結果の構造化に失敗しました'
    return NextResponse.json({ error: message }, { status: 500 })
  }

  // Step 4: documents テーブルに保存
  const searchDate = new Date().toISOString()
  const metadata: ResearchMetadata = {
    optimizedQuery,
    summary,
    sources,
    searchDate,
  }

  const { data: doc, error: insertError } = await supabase
    .from('documents')
    .insert({
      user_id: user.id,
      type: 'research',
      title: query.slice(0, 40),
      original_content: query,
      processed_content: rawText,
      metadata: metadata as unknown as Json,
    })
    .select()
    .single()

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 })
  }

  return NextResponse.json(docToResearch(doc), { status: 201 })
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
    .eq('type', 'research')
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const results: ResearchResult[] = (data ?? []).map(docToResearch)

  return NextResponse.json(results)
}
