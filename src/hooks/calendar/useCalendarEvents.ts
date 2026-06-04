'use client'

import { useCallback, useEffect, useState } from 'react'
import type { CalendarEvent, CalendarEventInput } from '@/types/calendar'

// Google token expiry: our API forwards the 401 status from Google
function isTokenExpired(status: number, errorCode: string): boolean {
  return (
    status === 401 &&
    (errorCode === 'GOOGLE_API_ERROR' || errorCode === 'NO_GOOGLE_TOKEN')
  )
}

export function useCalendarEvents(startDate: Date, endDate: Date) {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [needsReauth, setNeedsReauth] = useState(false)

  const fetchEvents = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    setNeedsReauth(false)

    const params = new URLSearchParams({
      start: startDate.toISOString(),
      end: endDate.toISOString(),
      includeTasks: 'true',
    })

    try {
      const res = await fetch(`/api/calendar/events?${params}`)
      if (res.status === 401) {
        const body = await res.json().catch(() => ({}))
        // Both missing token and expired token require re-authentication
        if (
          body?.error === 'NO_GOOGLE_TOKEN' ||
          body?.error === 'GOOGLE_API_ERROR'
        ) {
          setNeedsReauth(true)
          setEvents([])
          return
        }
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.message ?? body?.error ?? `HTTP ${res.status}`)
      }
      const data = await res.json()
      setEvents(data.events ?? [])
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '予期しないエラーが発生しました',
      )
    } finally {
      setIsLoading(false)
    }
  }, [startDate.getTime(), endDate.getTime()]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  const createEvent = useCallback(
    async (input: CalendarEventInput): Promise<void> => {
      const res = await fetch('/api/calendar/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        if (isTokenExpired(res.status, body?.error)) {
          setNeedsReauth(true)
          throw new Error('TOKEN_EXPIRED')
        }
        throw new Error(body?.message ?? body?.error ?? `HTTP ${res.status}`)
      }
      await fetchEvents()
    },
    [fetchEvents],
  )

  const updateEvent = useCallback(
    async (id: string, input: Partial<CalendarEventInput>): Promise<void> => {
      const res = await fetch(`/api/calendar/events/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        if (isTokenExpired(res.status, body?.error)) {
          setNeedsReauth(true)
          throw new Error('TOKEN_EXPIRED')
        }
        throw new Error(body?.message ?? body?.error ?? `HTTP ${res.status}`)
      }
      await fetchEvents()
    },
    [fetchEvents],
  )

  const deleteEvent = useCallback(
    async (id: string): Promise<void> => {
      const res = await fetch(`/api/calendar/events/${id}`, {
        method: 'DELETE',
      })
      if (res.status !== 204 && !res.ok) {
        const body = await res.json().catch(() => ({}))
        if (isTokenExpired(res.status, body?.error)) {
          setNeedsReauth(true)
          throw new Error('TOKEN_EXPIRED')
        }
        throw new Error(body?.message ?? body?.error ?? `HTTP ${res.status}`)
      }
      await fetchEvents()
    },
    [fetchEvents],
  )

  return {
    events,
    isLoading,
    error,
    needsReauth,
    createEvent,
    updateEvent,
    deleteEvent,
    refresh: fetchEvents,
  }
}
