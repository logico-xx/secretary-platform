'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

interface NavigationItemProps {
  href: string
  label: string
  icon: React.ReactElement
  exact?: boolean
  badge?: string | number
  onClick?: () => void
}

export function NavigationItem({
  href,
  label,
  icon,
  exact,
  badge,
  onClick,
}: NavigationItemProps) {
  const pathname = usePathname()
  const isActive = exact ? pathname === href : pathname.startsWith(href)

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150',
        isActive
          ? 'bg-surface-secondary text-foreground'
          : 'text-foreground-secondary hover:bg-surface hover:text-foreground',
      )}
    >
      <span
        className={cn(
          'shrink-0 transition-colors',
          isActive ? 'text-foreground' : 'text-foreground-tertiary',
        )}
      >
        {icon}
      </span>
      <span className="flex-1 truncate">{label}</span>
      {badge !== undefined && (
        <span className="ml-auto flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary/15 px-1.5 text-xs font-semibold text-primary">
          {badge}
        </span>
      )}
    </Link>
  )
}
