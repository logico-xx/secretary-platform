'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

interface SelectProps {
  options: SelectOption[]
  value?: string | string[]
  onChange: (value: string | string[]) => void
  placeholder?: string
  label?: string
  error?: string
  disabled?: boolean
  multiple?: boolean
  searchable?: boolean
  className?: string
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0 transition-transform duration-150', open && 'rotate-180')}
    >
      <path
        d="M3 5l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M2.5 7l3.5 3.5 5.5-6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function getLabel(options: SelectOption[], value: string | string[] | undefined, placeholder: string): string {
  if (!value || (Array.isArray(value) && value.length === 0)) return placeholder
  if (Array.isArray(value)) {
    const labels = value
      .map((v) => options.find((o) => o.value === v)?.label)
      .filter(Boolean)
    return labels.length > 0 ? labels.join(', ') : placeholder
  }
  return options.find((o) => o.value === value)?.label ?? placeholder
}

function isSelected(value: string | string[] | undefined, optionValue: string): boolean {
  if (!value) return false
  if (Array.isArray(value)) return value.includes(optionValue)
  return value === optionValue
}

export function Select({
  options,
  value,
  onChange,
  placeholder = '選択してください',
  label,
  error,
  disabled = false,
  multiple = false,
  searchable = false,
  className,
}: SelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const filteredOptions = searchable && query
    ? options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()))
    : options

  useEffect(() => {
    if (!open) {
      setQuery('')
      return
    }
    if (searchable) {
      requestAnimationFrame(() => searchRef.current?.focus())
    }
  }, [open, searchable])

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  function handleSelect(optionValue: string) {
    if (multiple) {
      const current = Array.isArray(value) ? value : []
      const next = current.includes(optionValue)
        ? current.filter((v) => v !== optionValue)
        : [...current, optionValue]
      onChange(next)
    } else {
      onChange(optionValue)
      setOpen(false)
    }
  }

  const displayLabel = getLabel(options, value, placeholder)
  const hasValue = value && (Array.isArray(value) ? value.length > 0 : true)

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={cn(
          'flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          hasValue ? 'text-foreground' : 'text-foreground-tertiary',
          disabled && 'cursor-not-allowed opacity-40',
          error && 'border-destructive/60',
        )}
      >
        <span className="truncate text-left">{displayLabel}</span>
        <ChevronIcon open={open} />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-lg border border-border bg-surface-elevated shadow-lg">
          {searchable && (
            <div className="border-b border-border p-2">
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="検索..."
                className="w-full rounded-md bg-surface px-3 py-1.5 text-sm text-foreground placeholder:text-foreground-tertiary focus:outline-none"
              />
            </div>
          )}
          <ul
            role="listbox"
            aria-multiselectable={multiple}
            className="max-h-56 overflow-y-auto py-1"
          >
            {filteredOptions.length === 0 ? (
              <li className="px-3.5 py-2 text-sm text-foreground-tertiary">
                該当なし
              </li>
            ) : (
              filteredOptions.map((option) => {
                const selected = isSelected(value, option.value)
                return (
                  <li
                    key={option.value}
                    role="option"
                    aria-selected={selected}
                    aria-disabled={option.disabled}
                    onClick={() => !option.disabled && handleSelect(option.value)}
                    className={cn(
                      'flex cursor-pointer items-center justify-between px-3.5 py-2 text-sm transition-colors',
                      selected
                        ? 'bg-primary/10 text-primary'
                        : 'text-foreground hover:bg-surface-secondary',
                      option.disabled && 'cursor-not-allowed opacity-40',
                    )}
                  >
                    <span>{option.label}</span>
                    {selected && <CheckIcon />}
                  </li>
                )
              })
            )}
          </ul>
        </div>
      )}

      {error && (
        <p className="mt-1.5 text-xs text-destructive">{error}</p>
      )}
    </div>
  )
}
