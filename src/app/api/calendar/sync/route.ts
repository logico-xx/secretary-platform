import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { listGoogleEvents, createGoogleEvent } from '@/lib/calendar/googleCalendar'

export async function POST() {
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

  const { data: tasks, error: tasksError } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', user.id)
    .eq('status', 'pending')
    .not('due_date', 'is', null)

  if (tasksError) {
    return NextResponse.json({ error: tasksError.message }, { status: 500 })
  }

  let synced = 0
  let skipped = 0
  let errors = 0

  if ((tasks ?? []).length === 0) {
    return NextResponse.json({ synced, skipped, errors })
  }

  const dueDates = (tasks ?? []).map((t) => t.due_date as string)
  const minDate = dueDates.reduce((a, b) => (a < b ? a : b))
  const maxDate = dueDates.reduce((a, b) => (a > b ? a : b))
  const timeMin = new Date(minDate).toISOString()
  const timeMax = new Date(maxDate + 'T23:59:59').toISOString()

  let googleEvents
  try {
    googleEvents = await listGoogleEvents(providerToken, timeMin, timeMax)
  } catch (err) {
    const e = err as Error & { status?: number }
    return NextResponse.json(
      { error: 'GOOGLE_API_ERROR', message: e.message },
      { status: e.status ?? 500 },
    )
  }

  const existingKeys = new Set(
    googleEvents.map((e) => `${e.title}::${e.start.slice(0, 10)}`),
  )

  for (const task of tasks ?? []) {
    const dueDate = task.due_date as string

    if (!dueDate) {
      skipped++
      continue
    }

    const key = `${task.title}::${dueDate.slice(0, 10)}`

    if (existingKeys.has(key)) {
      skipped++
      continue
    }

    const allDay = dueDate.length === 10

    try {
      await createGoogleEvent(providerToken, {
        title: task.title,
        start: dueDate,
        end: dueDate,
        allDay,
        description: task.description ?? undefined,
      })
      synced++
    } catch {
      errors++
    }
  }

  return NextResponse.json({ synced, skipped, errors })
}
