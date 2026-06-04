import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getTranscriptStatus } from '@/lib/ai/assemblyai'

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

  try {
    const result = await getTranscriptStatus(id)
    return NextResponse.json(result)
  } catch (err) {
    const message =
      err instanceof Error ? err.message : '文字起こしステータスの取得に失敗しました'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
