export interface CalendarEvent {
  id: string
  title: string
  start: string
  end: string
  allDay: boolean
  location?: string
  description?: string
  colorId?: string
  source: 'google' | 'task'
  taskId?: string
}

export interface CalendarEventInput {
  title: string
  start: string
  end: string
  allDay?: boolean
  location?: string
  description?: string
}

export type ViewMode = 'month' | 'week' | 'day'
