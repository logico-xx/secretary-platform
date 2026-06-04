import { cn } from '@/lib/utils'
import { NavigationItem } from './NavigationItem'
import { navItems } from './navConfig'

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  return (
    <aside
      className={cn(
        'hidden lg:flex w-60 shrink-0 flex-col border-r border-border bg-surface',
        className,
      )}
    >
      <div className="flex h-14 items-center gap-2.5 border-b border-border px-5">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M7 1.5L1.5 5v6L7 14l5.5-3V5L7 1.5z" fill="currentColor" />
          </svg>
        </div>
        <span className="text-sm font-semibold text-foreground">AI 秘書</span>
      </div>

      <nav
        aria-label="メインナビゲーション"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5"
      >
        {navItems.map((item) => (
          <NavigationItem key={item.href} {...item} />
        ))}
      </nav>
    </aside>
  )
}
