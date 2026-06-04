'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useAuth } from '@/lib/auth/AuthContext'

export function UserMenu() {
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  async function handleSignOut() {
    setIsSigningOut(true)
    try {
      await signOut()
      router.replace('/login')
    } finally {
      setIsSigningOut(false)
      setOpen(false)
    }
  }

  const displayName =
    user?.user_metadata?.full_name ??
    user?.user_metadata?.name ??
    user?.email ??
    'ユーザー'

  const email = user?.email ?? ''
  const avatarUrl: string | undefined = user?.user_metadata?.avatar_url

  const initials = displayName
    .split(' ')
    .map((part: string) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="ユーザーメニュー"
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-full overflow-hidden bg-surface-overlay text-sm font-semibold text-foreground',
          'transition-colors hover:bg-surface-elevated',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        )}
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt={displayName}
            className="h-full w-full object-cover"
          />
        ) : (
          initials || 'U'
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-xl border border-border bg-surface-elevated shadow-xl animate-scale-in z-50"
        >
          <div className="border-b border-border px-4 py-3">
            <p className="text-sm font-medium text-foreground truncate">
              {displayName}
            </p>
            <p className="truncate text-xs text-foreground-tertiary">{email}</p>
          </div>
          <div className="py-1">
            <div className="separator mx-3 my-1" />
            <button
              role="menuitem"
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
            >
              {isSigningOut ? 'サインアウト中...' : 'ログアウト'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
