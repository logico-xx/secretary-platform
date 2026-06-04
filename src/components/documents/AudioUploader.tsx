'use client'

import { useCallback, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { Alert } from '@/components/ui'

interface AudioUploaderProps {
  onFileSelect: (file: File) => void
  disabled?: boolean
}

const ACCEPTED_TYPES = [
  'audio/mpeg',
  'audio/wav',
  'audio/x-wav',
  'audio/mp4',
  'audio/x-m4a',
  'video/mp4',
  'video/webm',
  'audio/webm',
]
const ACCEPTED_EXTENSIONS = ['.mp3', '.wav', '.m4a', '.mp4', '.webm']
const MAX_SIZE_BYTES = 100 * 1024 * 1024 // 100MB

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function MicIcon() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="text-foreground-tertiary"
    >
      <rect
        x="11"
        y="4"
        width="10"
        height="16"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M6 16c0 5.523 4.477 10 10 10s10-4.477 10-10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M16 26v2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function FileIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="text-primary shrink-0"
    >
      <path
        d="M4 2h8l4 4v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 2v4h4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function AudioUploader({
  onFileSelect,
  disabled = false,
}: AudioUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)

  const validate = useCallback((file: File): string | null => {
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()
    const isValidType =
      ACCEPTED_TYPES.includes(file.type) || ACCEPTED_EXTENSIONS.includes(ext)
    if (!isValidType) {
      return `対応していないファイル形式です。${ACCEPTED_EXTENSIONS.join(', ')} のみ対応しています。`
    }
    if (file.size > MAX_SIZE_BYTES) {
      return `ファイルサイズが大きすぎます。100MB 以下のファイルを選択してください（現在: ${formatBytes(file.size)}）。`
    }
    return null
  }, [])

  const handleFile = useCallback(
    (file: File) => {
      const err = validate(file)
      if (err) {
        setValidationError(err)
        setSelectedFile(null)
        return
      }
      setValidationError(null)
      setSelectedFile(file)
      onFileSelect(file)
    },
    [validate, onFileSelect],
  )

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFile(file)
    },
    [handleFile],
  )

  const handleClick = useCallback(() => {
    if (!disabled) inputRef.current?.click()
  }, [disabled])

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      if (!disabled) setIsDragOver(true)
    },
    [disabled],
  )

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)
      if (disabled) return
      const file = e.dataTransfer.files?.[0]
      if (file) handleFile(file)
    },
    [disabled, handleFile],
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleClick()
      }
    },
    [handleClick],
  )

  return (
    <div className="flex flex-col gap-3">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="音声ファイルをアップロード"
        aria-disabled={disabled}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 transition-colors duration-200',
          'select-none outline-none',
          'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          isDragOver && !disabled
            ? 'border-primary bg-primary/5'
            : 'border-border bg-surface-secondary',
          !disabled &&
            'cursor-pointer hover:border-primary/50 hover:bg-surface-elevated',
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <MicIcon />
        <div className="text-center">
          <p className="text-sm font-medium text-foreground">
            {isDragOver ? 'ここにドロップ' : '音声ファイルをドラッグ&ドロップ'}
          </p>
          <p className="mt-1 text-xs text-foreground-tertiary">
            または クリックしてファイルを選択
          </p>
        </div>
        <p className="text-xs text-foreground-tertiary">
          {ACCEPTED_EXTENSIONS.join(', ')} &nbsp;・&nbsp; 最大 100MB
        </p>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_EXTENSIONS.join(',')}
          onChange={handleInputChange}
          disabled={disabled}
          className="sr-only"
          aria-hidden="true"
          tabIndex={-1}
        />
      </div>

      {validationError && (
        <Alert
          type="error"
          message={validationError}
          dismissible
          onDismiss={() => setValidationError(null)}
        />
      )}

      {selectedFile && !validationError && (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3">
          <FileIcon />
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {selectedFile.name}
            </p>
            <p className="text-xs text-foreground-tertiary">
              {formatBytes(selectedFile.size)}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
