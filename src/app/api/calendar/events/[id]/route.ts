import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updateGoogleEvent, deleteGoogleEvent } from '@/lib/calendar/googleCalendar'
import type { CalendarEventInput } from '@/types/calendar'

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

  if (id.startsWith('task-')) {
    return NextResponse.json(
      { error: 'BAD_REQUEST', message: 'タスクイベントは Calendar API では編集できません' },
      { status: 400 },
    )
  }

  const {
    data: { session },
  } = await supabase.auth.getSession()

  const providerToken = session?.provider_token
  if (!providerToken) {
    return NextResponse.json(
      { error: 'NO_GOOGLE_TOKEN', message: 'Google Calendar の再認証が必要です' },
      { status: 401 },
    )
  }

  const body: Partial<CalendarEventInput> = await request.json()

  try {
    const event = await updateGoogleEvent(providerToken, id, body)
    return NextResponse.json(event)
  } catch (err) {
    const e = err as Error & { status?: number }
    return NextResponse.json(
      { error: 'GOOGLE_API_ERROR', message: e.message },
      { status: e.status ?? 500 },
    )
  }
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

  if (id.startsWith('task-')) {
    return NextResponse.json(
      { error: 'BAD_REQUEST', message: 'タスクイベントは Calendar API では削除できません' },
      { status: 400 },
    )
  }

  const {
    data: { session },
  } = await supabase.auth.getSession()

  const providerToken = session?.provider_token
  if (!providerToken) {
    return NextResponse.json(
      { error: 'NO_GOOGLE_TOKEN', message: 'Google Calendar の再認証が必要です' },
      { status: 401 },
    )
  }

  try {
    await deleteGoogleEvent(providerToken, id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    const e = err as Error & { status?: number }
    return NextResponse.json(
      { error: 'GOOGLE_API_ERROR', message: e.message },
      { status: e.status ?? 500 },
    )
  }
}
