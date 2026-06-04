'use client'

import { useState } from 'react'
import { Button, Textarea } from '@/components/ui'

interface ResearchInputProps {
  onSubmit: (query: string) => void
  disabled?: boolean
}

export function ResearchInput({
  onSubmit,
  disabled = false,
}: ResearchInputProps) {
  const [query, setQuery] = useState('')

  function handleSubmit() {
    const trimmed = query.trim()
    if (!trimmed) return
    onSubmit(trimmed)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Textarea
        rows={4}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="例: 最新のAI技術トレンド、生成AIの企業活用事例など"
        disabled={disabled}
        aria-label="リサーチクエリ"
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-foreground-tertiary">
          Ctrl + Enter（Mac は ⌘ + Enter）で送信
        </p>
        <Button
          variant="primary"
          size="md"
          disabled={disabled || !query.trim()}
          onClick={handleSubmit}
        >
          リサーチ実行
        </Button>
      </div>
    </div>
  )
}
