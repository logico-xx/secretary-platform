'use client'

import { useState } from 'react'
import { Button, Modal } from '@/components/ui'
import { TaskAlertBanner } from '@/components/tasks/TaskAlertBanner'
import { TaskFilter } from '@/components/tasks/TaskFilter'
import { TaskForm } from '@/components/tasks/TaskForm'
import { TaskList } from '@/components/tasks/TaskList'
import { TaskProvider, useTaskContext } from '@/contexts/TaskContext'
import type { Task, TaskFilters, TaskInput } from '@/types/task'

function TasksPageInner() {
  const {
    tasks,
    isLoading,
    filters,
    setFilters,
    createTask,
    updateTask,
    deleteTask,
    toggleStatus,
  } = useTaskContext()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  function openCreate() {
    setEditingTask(null)
    setIsModalOpen(true)
  }

  function openEdit(task: Task) {
    setEditingTask(task)
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setEditingTask(null)
  }

  async function handleSubmit(input: TaskInput) {
    if (editingTask) {
      await updateTask(editingTask.id, input)
    } else {
      await createTask(input)
    }
    closeModal()
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <TaskAlertBanner />

      {/* Page header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">タスク管理</h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            タスクの作成・管理・進捗の追跡ができます
          </p>
        </div>
        <Button
          onClick={openCreate}
          leftIcon={
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M7 2v10M2 7h10"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          }
        >
          タスクを追加
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-5">
        <TaskFilter filters={filters} onChange={setFilters} />
      </div>

      {/* Task count */}
      <p className="mb-3 text-xs text-foreground-tertiary">
        {isLoading ? '読み込み中...' : `${tasks.length}件のタスク`}
      </p>

      {/* Task list */}
      <TaskList
        tasks={tasks}
        isLoading={isLoading}
        filters={filters}
        onToggle={toggleStatus}
        onEdit={openEdit}
        onDelete={deleteTask}
      />

      {/* Create / edit modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingTask ? 'タスクを編集' : '新しいタスク'}
        description={
          editingTask ? 'タスクの内容を更新します' : '新しいタスクを作成します'
        }
        size="md"
      >
        <TaskForm
          task={editingTask ?? undefined}
          onSubmit={handleSubmit}
          onCancel={closeModal}
        />
      </Modal>
    </div>
  )
}

export default function TasksPage() {
  const [filters, setFilters] = useState<TaskFilters>({
    status: 'all',
    priority: 'all',
    dueRange: 'all',
  })

  return (
    <TaskProvider filters={filters} setFilters={setFilters}>
      <TasksPageInner />
    </TaskProvider>
  )
}
