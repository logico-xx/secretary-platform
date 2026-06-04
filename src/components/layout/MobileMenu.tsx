'use client'

import { useEffect } from 'react'
import { cn } from '@/lib/utils'
import { NavigationItem } from './NavigationItem'
import { navItems } from './navConfig'

interface MobileMenuProps {
  isOpen: boolean
  onClose: () => void
}

export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="ナビゲーションメニュー"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-surface shadow-xl lg:hidden',
          'animate-slide-in',
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M7 1.5L1.5 5v6L7 14l5.5-3V5L7 1.5z" fill="currentColor" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-foreground">AI 秘書</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="メニューを閉じる"
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-lg text-foreground-secondary',
              'transition-colors hover:bg-surface-secondary hover:text-foreground',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            )}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M12 4L4 12M4 4l8 8"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <nav
          aria-label="モバイルナビゲーション"
          className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5"
        >
          {navItems.map((item) => (
            <NavigationItem key={item.href} {...item} onClick={onClose} />
          ))}
        </nav>
      </div>
    </>
  )
}
