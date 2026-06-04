import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { StylePatterns, WritingStyle } from '@/types/document'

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
    .from('writing_styles')
    .select()
    .eq('user_id', user.id)
    .single()

  if (error) {
    // レコードが存在しない場合は null を返す
    if (error.code === 'PGRST116') {
      return NextResponse.json(null)
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const patterns = data.style_patterns as unknown as StylePatterns

  const writingStyle: WritingStyle = {
    id: data.id,
    formalityLevel: patterns.formalityLevel,
    sentenceLengthTendency: patterns.sentenceLengthTendency,
    characteristics: patterns.characteristics,
    vocabulary: patterns.vocabulary,
    sampleCount: data.sample_count,
    updatedAt: data.updated_at,
  }

  return NextResponse.json(writingStyle)
}
