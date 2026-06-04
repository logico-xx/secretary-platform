import type { CalendarEvent, CalendarEventInput } from '@/types/calendar'

const BASE = 'https://www.googleapis.com/calendar/v3'
const CALENDAR_ID = 'primary'

interface GoogleEventDateTime {
  dateTime?: string
  date?: string
  timeZone?: string
}

interface GoogleEvent {
  id: string
  summary?: string
  start: GoogleEventDateTime
  end: GoogleEventDateTime
  location?: string
  description?: string
  colorId?: string
}

interface GoogleEventsListResponse {
  items: GoogleEvent[]
}

function toCalendarEvent(event: GoogleEvent): CalendarEvent {
  const allDay = Boolean(event.start.date && !event.start.dateTime)
  return {
    id: event.id,
    title: event.summary ?? '',
    start: (event.start.dateTime ?? event.start.date) as string,
    end: (event.end.dateTime ?? event.end.date) as string,
    allDay,
    location: event.location,
    description: event.description,
    colorId: event.colorId,
    source: 'google',
  }
}

function toGoogleEventBody(input: Partial<CalendarEventInput>): Record<string, unknown> {
  const body: Record<string, unknown> = {}

  if (input.title !== undefined) {
    body.summary = input.title
  }

  if (input.start !== undefined && input.end !== undefined) {
    if (input.allDay) {
      // allDay events use date-only strings; strip any time component
      body.start = { date: input.start.substring(0, 10) }
      body.end = { date: input.end.substring(0, 10) }
    } else {
      body.start = { dateTime: input.start }
      body.end = { dateTime: input.end }
    }
  } else {
    // Partial update — handle start and end independently when only one is given
    if (input.start !== undefined) {
      body.start = input.allDay
        ? { date: input.start.substring(0, 10) }
        : { dateTime: input.start }
    }
    if (input.end !== undefined) {
      body.end = input.allDay
        ? { date: input.end.substring(0, 10) }
        : { dateTime: input.end }
    }
  }

  if (input.location !== undefined) body.location = input.location
  if (input.description !== undefined) body.description = input.description

  return body
}

async function googleFetch<T>(
  url: string,
  accessToken: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
  })

  if (!res.ok) {
    const text = await res.text()
    const err = new Error(text || res.statusText) as Error & { status: number }
    err.status = res.status
    throw err
  }

  // 204 No Content has no body
  if (res.status === 204) return undefined as T

  return res.json() as Promise<T>
}

export async function listGoogleEvents(
  accessToken: string,
  timeMin: string,
  timeMax: string,
): Promise<CalendarEvent[]> {
  const params = new URLSearchParams({
    timeMin,
    timeMax,
    singleEvents: 'true',
    orderBy: 'startTime',
  })
  const url = `${BASE}/calendars/${encodeURIComponent(CALENDAR_ID)}/events?${params}`
  const data = await googleFetch<GoogleEventsListResponse>(url, accessToken)
  return (data.items ?? []).map(toCalendarEvent)
}

export async function createGoogleEvent(
  accessToken: string,
  input: CalendarEventInput,
): Promise<CalendarEvent> {
  const url = `${BASE}/calendars/${encodeURIComponent(CALENDAR_ID)}/events`
  const event = await googleFetch<GoogleEvent>(url, accessToken, {
    method: 'POST',
    body: JSON.stringify(toGoogleEventBody(input)),
  })
  return toCalendarEvent(event)
}

// Convert a UTC ISO string to a timezone-offset ISO string matching the given IANA timezone.
// e.g. ("2026-06-13T01:30:00.000Z", "Asia/Tokyo") → "2026-06-13T10:30:00+09:00"
function toTimezoneIso(utcIso: string, timeZone: string): string {
  const d = new Date(utcIso)
  // sv-SE locale produces YYYY-MM-DD HH:MM:SS — a reliable numeric format
  const localStr = d.toLocaleString('sv-SE', { timeZone })   // "2026-06-13 10:30:00"
  const utcStr   = d.toLocaleString('sv-SE', { timeZone: 'UTC' }) // "2026-06-13 01:30:00"
  const offsetMins = Math.round(
    (new Date(localStr.replace(' ', 'T') + 'Z').getTime() -
     new Date(utcStr.replace(' ', 'T')   + 'Z').getTime()) / 60000,
  )
  const [date, time] = localStr.split(' ')
  const sign = offsetMins >= 0 ? '+' : '-'
  const abs  = Math.abs(offsetMins)
  return `${date}T${time}${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`
}

export async function updateGoogleEvent(
  accessToken: string,
  eventId: string,
  input: Partial<CalendarEventInput>,
): Promise<CalendarEvent> {
  const url = `${BASE}/calendars/${encodeURIComponent(CALENDAR_ID)}/events/${encodeURIComponent(eventId)}`

  // GET the full event first — we use PUT so all Google-managed fields are preserved
  const existing = await googleFetch<GoogleEvent>(url, accessToken)
  const merged: Record<string, unknown> = { ...existing }

  if (input.title       !== undefined) merged.summary     = input.title
  if (input.location    !== undefined) merged.location    = input.location
  if (input.description !== undefined) merged.description = input.description

  if (input.start !== undefined && input.end !== undefined) {
    if (input.allDay) {
      merged.start = { date: input.start.substring(0, 10) }
      merged.end   = { date: input.end.substring(0, 10) }
    } else {
      const wasAllDay = Boolean(existing.start.date && !existing.start.dateTime)
      const existingStartMs = existing.start.dateTime ? new Date(existing.start.dateTime).getTime() : null
      const existingEndMs   = existing.end.dateTime   ? new Date(existing.end.dateTime).getTime()   : null
      const newStartMs = new Date(input.start).getTime()
      const newEndMs   = new Date(input.end).getTime()

      const timeUnchanged =
        !wasAllDay &&
        existingStartMs !== null && existingEndMs !== null &&
        existingStartMs === newStartMs && existingEndMs === newEndMs

      if (timeUnchanged) {
        // User only changed metadata — send Google's exact datetime strings back unchanged
        merged.start = existing.start
        merged.end   = existing.end
      } else {
        // Time actually changed: convert to match existing timezone so Google accepts it
        const tz = existing.start.timeZone
        if (tz) {
          merged.start = { dateTime: toTimezoneIso(input.start, tz), timeZone: tz }
          merged.end   = { dateTime: toTimezoneIso(input.end,   tz), timeZone: tz }
        } else {
          merged.start = { dateTime: input.start }
          merged.end   = { dateTime: input.end }
        }
      }
    }
  }

  const event = await googleFetch<GoogleEvent>(url, accessToken, {
    method: 'PUT',
    body: JSON.stringify(merged),
  })
  return toCalendarEvent(event)
}

export async function deleteGoogleEvent(
  accessToken: string,
  eventId: string,
): Promise<void> {
  const url = `${BASE}/calendars/${encodeURIComponent(CALENDAR_ID)}/events/${encodeURIComponent(eventId)}`
  await googleFetch<void>(url, accessToken, { method: 'DELETE' })
}
