'use client'

import { useEffect, useMemo, useState } from 'react'
import { Modal, Button } from '@/components/ui'
import { CalendarHeader } from '@/components/calendar/CalendarHeader'
import { CalendarView } from '@/components/calendar/CalendarView'
import { CalendarWeekView } from '@/components/calendar/CalendarWeekView'
import { EventForm } from '@/components/calendar/EventForm'
import { TaskForm } from '@/components/tasks/TaskForm'
import { useCalendarEvents } from '@/hooks/calendar/useCalendarEvents'
import { useTasks } from '@/hooks/tasks/useTasks'
import { signInWithGoogle } from '@/lib/auth/auth'
import { cn } from '@/lib/utils'
import type {
  CalendarEvent,
  CalendarEventInput,
  ViewMode,
} from '@/types/calendar'
import type { TaskInput } from '@/types/task'

type CreateMode = 'event' | 'task'

function getDateRange(date: Date, mode: ViewMode): { start: Date; end: Date } {
  if (mode === 'month') {
    const start = new Date(date.getFullYear(), date.getMonth(), 1)
    const end = new Date(
      date.getFullYear(),
      date.getMonth() + 1,
      0,
      23,
      59,
      59,
      999,
    )
    return { start, end }
  }
  if (mode === 'week') {
    const start = new Date(date)
    start.setDate(date.getDate() - date.getDay())
    start.setHours(0, 0, 0, 0)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    end.setHours(23, 59, 59, 999)
    return { start, end }
  }
  // day
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)
  const end = new Date(date)
  end.setHours(23, 59, 59, 999)
  return { start, end }
}

function getWeekDays(date: Date): Date[] {
  const sun = new Date(date)
  sun.setDate(date.getDate() - date.getDay())
  sun.setHours(0, 0, 0, 0)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sun)
    d.setDate(sun.getDate() + i)
    return d
  })
}

export default function CalendarPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('month')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [createMode, setCreateMode] = useState<CreateMode>('event')
  const [initialDate, setInitialDate] = useState<Date | undefined>(undefined)
  const [isSyncing, setIsSyncing] = useState(false)
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null)
  const [editError, setEditError] = useState<string | null>(null)

  const { start: rangeStart, end: rangeEnd } = useMemo(
    () => getDateRange(currentDate, viewMode),
    // Re-compute only when the date value or mode changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate(),
      viewMode,
    ],
  )

  const {
    events,
    isLoading,
    needsReauth,
    createEvent,
    updateEvent,
    deleteEvent,
    refresh,
  } = useCalendarEvents(rangeStart, rangeEnd)
  const { tasks: allTasks, createTask, updateTask, deleteTask } = useTasks()

  // ページ初回表示時に1回だけ自動同期
  useEffect(() => {
    async function runAutoSync() {
      setIsSyncing(true)
      try {
        const res = await fetch('/api/calendar/sync', { method: 'POST' })
        if (res.ok) {
          setLastSyncedAt(new Date())
          await refresh()
        }
        // NO_GOOGLE_TOKEN などのエラーは静かに無視
      } catch {
        // ネットワークエラーなども無視
      } finally {
        setIsSyncing(false)
      }
    }
    runAutoSync()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps — 初回マウント時のみ

  function handlePrev() {
    setCurrentDate((prev) => {
      const d = new Date(prev)
      if (viewMode === 'month') d.setMonth(d.getMonth() - 1)
      else if (viewMode === 'week') d.setDate(d.getDate() - 7)
      else d.setDate(d.getDate() - 1)
      return d
    })
  }

  function handleNext() {
    setCurrentDate((prev) => {
      const d = new Date(prev)
      if (viewMode === 'month') d.setMonth(d.getMonth() + 1)
      else if (viewMode === 'week') d.setDate(d.getDate() + 7)
      else d.setDate(d.getDate() + 1)
      return d
    })
  }

  async function handleSync() {
    if (isSyncing) return
    setIsSyncing(true)
    try {
      await fetch('/api/calendar/sync', { method: 'POST' })
      setLastSyncedAt(new Date())
    } catch {
      // Endpoint may not exist yet; fail silently
    } finally {
      setIsSyncing(false)
    }
  }

  async function handleReauth() {
    try {
      await signInWithGoogle()
    } catch {
      /* redirects */
    }
  }

  function handleDayClick(date: Date) {
    setInitialDate(date)
    setCreateMode('event')
    setIsCreating(true)
  }

  function closeCreateModal() {
    setIsCreating(false)
    setInitialDate(undefined)
  }

  function handleEventClick(event: CalendarEvent) {
    setEditError(null)
    setSelectedEvent(event)
  }

  async function handleCreateEvent(input: CalendarEventInput) {
    await createEvent(input)
    closeCreateModal()
  }

  async function handleCreateTask(input: TaskInput) {
    await createTask(input)
    await refresh()
    closeCreateModal()
  }

  function handleMutationError(err: unknown, fallback: string) {
    const msg = err instanceof Error ? err.message : fallback
    // TOKEN_EXPIRED は needsReauth が true になるので閉じるだけでよい
    if (msg === 'TOKEN_EXPIRED') {
      setSelectedEvent(null)
      setIsCreating(false)
      return
    }
    setEditError(msg || fallback)
  }

  async function handleUpdateEvent(input: CalendarEventInput) {
    if (!selectedEvent) return
    setEditError(null)
    try {
      await updateEvent(selectedEvent.id, input)
      setSelectedEvent(null)
    } catch (err) {
      handleMutationError(err, '更新に失敗しました')
    }
  }

  async function handleUpdateTask(input: TaskInput) {
    const task = allTasks.find((t) => t.id === selectedEvent?.taskId)
    if (!task) return
    setEditError(null)
    try {
      await updateTask(task.id, input)
      await refresh()
      setSelectedEvent(null)
    } catch (err) {
      handleMutationError(err, '更新に失敗しました')
    }
  }

  async function handleDeleteTask() {
    const task = allTasks.find((t) => t.id === selectedEvent?.taskId)
    if (!task) return
    setEditError(null)
    try {
      await deleteTask(task.id)

      // 同期で作られた対応 Google Calendar イベントも削除する
      // due_date がある場合のみ: その日付範囲で Google イベントを検索し、
      // 同じタイトルのものをすべて削除
      if (task.due_date) {
        const dateStr = task.due_date.slice(0, 10)
        const dayStart = encodeURIComponent(
          new Date(`${dateStr}T00:00:00`).toISOString(),
        )
        const dayEnd = encodeURIComponent(
          new Date(`${dateStr}T23:59:59`).toISOString(),
        )
        try {
          // includeTasks なし → Google Calendar イベントのみ取得（dedup なし）
          const res = await fetch(
            `/api/calendar/events?start=${dayStart}&end=${dayEnd}`,
          )
          if (res.ok) {
            const { events: dayEvents } = (await res.json()) as {
              events: CalendarEvent[]
            }
            const matches = dayEvents.filter(
              (e) => e.source === 'google' && e.title === task.title,
            )
            await Promise.allSettled(
              matches.map((e) =>
                fetch(`/api/calendar/events/${e.id}`, { method: 'DELETE' }),
              ),
            )
          }
        } catch {
          // Google Calendar クリーンアップ失敗はサイレント無視
        }
      }

      await refresh()
      setSelectedEvent(null)
    } catch (err) {
      handleMutationError(err, '削除に失敗しました')
    }
  }

  async function handleDeleteEvent() {
    if (!selectedEvent) return
    try {
      await deleteEvent(selectedEvent.id)
      setSelectedEvent(null)
    } catch (err) {
      handleMutationError(err, '削除に失敗しました')
    }
  }

  const isEditingTask = selectedEvent?.source === 'task'
  const editingTask =
    isEditingTask && selectedEvent?.taskId
      ? (allTasks.find((t) => t.id === selectedEvent.taskId) ?? null)
      : null

  const initialDateStr = initialDate
    ? `${initialDate.getFullYear()}-${String(initialDate.getMonth() + 1).padStart(2, '0')}-${String(initialDate.getDate()).padStart(2, '0')}`
    : undefined

  return (
    <div className="flex h-full flex-col">
      <CalendarHeader
        currentDate={currentDate}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onPrev={handlePrev}
        onNext={handleNext}
        isSyncing={isSyncing}
        lastSyncedAt={lastSyncedAt}
        onSync={handleSync}
        needsReauth={needsReauth}
        onReauth={handleReauth}
      />

      <div
        className={cn(
          'flex-1 overflow-auto',
          (viewMode === 'week' || viewMode === 'day') && 'overflow-hidden',
        )}
      >
        {needsReauth ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-elevated">
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden="true"
                className="text-foreground-secondary"
              >
                <rect
                  x="3"
                  y="5"
                  width="26"
                  height="22"
                  rx="3"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path d="M3 11h26" stroke="currentColor" strokeWidth="1.8" />
                <path
                  d="M10 3v4M22 3v4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <p className="text-base font-semibold text-foreground">
                Google カレンダーを接続してください
              </p>
              <p className="mt-1 text-sm text-foreground-secondary">
                カレンダーを表示するには Google アカウントとの連携が必要です
              </p>
            </div>
            <Button variant="primary" onClick={handleReauth}>
              Google カレンダーを接続
            </Button>
          </div>
        ) : viewMode === 'month' ? (
          <div className="p-4">
            <CalendarView
              year={currentDate.getFullYear()}
              month={currentDate.getMonth()}
              events={events}
              isLoading={isLoading}
              onEventClick={handleEventClick}
              onDayClick={handleDayClick}
            />
          </div>
        ) : (
          <CalendarWeekView
            days={
              viewMode === 'week' ? getWeekDays(currentDate) : [currentDate]
            }
            events={events}
            isLoading={isLoading}
            onEventClick={handleEventClick}
            onSlotClick={(date, hour) => {
              const d = new Date(date)
              d.setHours(hour, 0, 0, 0)
              setInitialDate(d)
              setCreateMode('event')
              setIsCreating(true)
            }}
          />
        )}
      </div>

      {/* Create modal — イベント / タスク 切り替え */}
      <Modal
        isOpen={isCreating}
        onClose={closeCreateModal}
        title="追加"
        size="md"
      >
        <div className="mb-5 flex rounded-lg border border-border bg-surface p-0.5">
          {(['event', 'task'] as CreateMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setCreateMode(mode)}
              className={cn(
                'flex-1 rounded-md py-1.5 text-sm font-medium transition-all duration-150',
                createMode === mode
                  ? 'bg-surface-elevated text-foreground shadow-sm'
                  : 'text-foreground-secondary hover:text-foreground',
              )}
            >
              {mode === 'event' ? 'カレンダーイベント' : 'タスク'}
            </button>
          ))}
        </div>

        {createMode === 'event' ? (
          <EventForm
            initialDate={initialDate}
            onSubmit={handleCreateEvent}
            onCancel={closeCreateModal}
          />
        ) : (
          <TaskForm
            initialDueDate={initialDateStr}
            onSubmit={handleCreateTask}
            onCancel={closeCreateModal}
          />
        )}
      </Modal>

      {/* Edit modal */}
      <Modal
        isOpen={!!selectedEvent}
        onClose={() => {
          setSelectedEvent(null)
          setEditError(null)
        }}
        title={isEditingTask ? 'タスクを編集' : 'イベントを編集'}
        size="md"
      >
        {editError && (
          <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {editError}
          </div>
        )}

        {selectedEvent && isEditingTask ? (
          editingTask ? (
            <div className="flex flex-col gap-4">
              <TaskForm
                task={editingTask}
                onSubmit={handleUpdateTask}
                onCancel={() => {
                  setSelectedEvent(null)
                  setEditError(null)
                }}
              />
              <div className="flex justify-start border-t border-border pt-3">
                <Button variant="destructive" size="sm" onClick={handleDeleteTask}>
                  削除
                </Button>
              </div>
            </div>
          ) : (
            // タスクがフィルタで非表示の場合 — 基本情報のみ表示
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-xs font-medium text-foreground-secondary">
                  タイトル
                </p>
                <p className="mt-1 text-sm text-foreground">
                  {selectedEvent.title}
                </p>
              </div>
              <p className="text-xs text-foreground-tertiary">
                タスク管理ページから編集できます
              </p>
              <div className="flex justify-end pt-2">
                <Button variant="ghost" onClick={() => setSelectedEvent(null)}>
                  閉じる
                </Button>
              </div>
            </div>
          )
        ) : selectedEvent ? (
          <div className="flex flex-col gap-4">
            <EventForm
              event={selectedEvent}
              onSubmit={handleUpdateEvent}
              onCancel={() => {
                setSelectedEvent(null)
                setEditError(null)
              }}
            />
            <div className="flex justify-start border-t border-border pt-3">
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDeleteEvent}
              >
                削除
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
