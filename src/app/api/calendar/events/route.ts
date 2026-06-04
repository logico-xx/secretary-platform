import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { listGoogleEvents, createGoogleEvent } from '@/lib/calendar/googleCalendar'
import type { CalendarEvent, CalendarEventInput } from '@/types/calendar'
import type { Tables } from '@/types/database'

function taskToCalendarEvent(task: Tables<'tasks'>): CalendarEvent {
  const dueDate = task.due_date as string
  // A date-only string has exactly 10 characters (YYYY-MM-DD)
  const allDay = dueDate.length === 10
  return {
    id: `task-${task.id}`,
    title: task.title,
    start: dueDate,
    end: dueDate,
    allDay,
    source: 'task',
    taskId: task.id,
  }
}

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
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

  const { searchParams } = request.nextUrl
  const start = searchParams.get('start')
  const end = searchParams.get('end')
  const includeTasks = searchParams.get('includeTasks') === 'true'

  if (!start || !end) {
    return NextResponse.json(
      { error: 'BAD_REQUEST', message: 'start and end query params are required' },
      { status: 400 },
    )
  }

  let googleEvents: CalendarEvent[]
  try {
    googleEvents = await listGoogleEvents(providerToken, start, end)
  } catch (err) {
    const e = err as Error & { status?: number }
    return NextResponse.json(
      { error: 'GOOGLE_API_ERROR', message: e.message },
      { status: e.status ?? 500 },
    )
  }

  let events: CalendarEvent[] = googleEvents

  if (includeTasks) {
    const { data: tasks, error: tasksError } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'pending')
      .not('due_date', 'is', null)
      .gte('due_date', start)
      .lte('due_date', end)

    if (tasksError) {
      return NextResponse.json({ error: tasksError.message }, { status: 500 })
    }

    const taskEvents = (tasks ?? []).map(taskToCalendarEvent)

    // タスクと同じタイトル・同じ日の Google イベントは自動同期で作られた重複とみなして除外する
    const taskKeys = new Set(
      taskEvents.map((t) => `${t.title}::${t.start.slice(0, 10)}`),
    )
    const dedupedGoogleEvents = googleEvents.filter(
      (ge) => !taskKeys.has(`${ge.title}::${ge.start.slice(0, 10)}`),
    )

    events = [...dedupedGoogleEvents, ...taskEvents]
  }

  return NextResponse.json({ events })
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

  const body: CalendarEventInput = await request.json()

  if (!body.title || !body.start || !body.end) {
    return NextResponse.json(
      { error: 'BAD_REQUEST', message: 'title, start, and end are required' },
      { status: 400 },
    )
  }

  try {
    const event = await createGoogleEvent(providerToken, body)
    return NextResponse.json(event, { status: 201 })
  } catch (err) {
    const e = err as Error & { status?: number }
    return NextResponse.json(
      { error: 'GOOGLE_API_ERROR', message: e.message },
      { status: e.status ?? 500 },
    )
  }
}
