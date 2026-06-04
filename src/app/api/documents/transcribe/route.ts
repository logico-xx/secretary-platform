import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { uploadAudio, createTranscript } from '@/lib/ai/assemblyai'

const ALLOWED_MIME_TYPES = new Set([
  'audio/mpeg',
  'audio/wav',
  'audio/x-wav',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'video/mp4',
  'video/webm',
  'audio/webm',
])

const ALLOWED_EXTENSIONS = new Set(['mp3', 'wav', 'm4a', 'mp4', 'webm'])
const MAX_FILE_SIZE = 100 * 1024 * 1024 // 100MB

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let file: File | null = null
  try {
    const formData = await request.formData()
    file = formData.get('file') as File | null
  } catch {
    return NextResponse.json(
      { error: 'リクエストの解析に失敗しました' },
      { status: 400 },
    )
  }

  if (!file) {
    return NextResponse.json({ error: 'ファイルが必要です' }, { status: 400 })
  }

  // Extension check
  const fileName = file.name ?? ''
  const ext = fileName.split('.').pop()?.toLowerCase() ?? ''
  if (!ALLOWED_EXTENSIONS.has(ext) && !ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      {
        error:
          '対応していないファイル形式です。mp3、wav、m4a、mp4、webm のみアップロード可能です',
      },
      { status: 400 },
    )
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: 'ファイルサイズが100MBを超えています' },
      { status: 400 },
    )
  }

  const buffer = Buffer.from(await file.arrayBuffer())

  let uploadUrl: string
  let transcriptId: string

  try {
    uploadUrl = await uploadAudio(buffer)
  } catch (err) {
    const message =
      err instanceof Error ? err.message : '音声ファイルのアップロードに失敗しました'
    return NextResponse.json({ error: message }, { status: 500 })
  }

  try {
    transcriptId = await createTranscript(uploadUrl)
  } catch (err) {
    const message =
      err instanceof Error ? err.message : '文字起こしジョブの作成に失敗しました'
    return NextResponse.json({ error: message }, { status: 500 })
  }

  return NextResponse.json({ transcriptId }, { status: 201 })
}
