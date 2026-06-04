import type { ResearchSource } from '@/types/research'

interface SourcesListProps {
  sources: ResearchSource[]
}

function ExternalLinkIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M5 2H2a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V7M7.5 1H11m0 0v3.5M11 1L5.5 6.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function formatPublishedDate(dateStr: string | null): string | null {
  if (!dateStr) return null
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return null
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}/${mm}/${dd}`
}

export function SourcesList({ sources }: SourcesListProps) {
  if (sources.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface py-8 text-center">
        <p className="text-sm text-foreground-tertiary">出典情報がありません</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {sources.map((source, index) => {
        const publishedDate = formatPublishedDate(source.publishedDate)
        return (
          <div
            key={index}
            className="rounded-xl border border-border bg-surface px-4 py-3.5 transition-colors hover:bg-surface-secondary"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0 space-y-1.5">
                {/* Title with external link */}
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  <span className="line-clamp-1">{source.title}</span>
                  <ExternalLinkIcon />
                </a>

                {/* URL */}
                <p className="truncate text-xs text-foreground-tertiary">
                  {source.url}
                </p>

                {/* Metadata row */}
                {publishedDate && (
                  <p className="text-xs text-foreground-tertiary">
                    公開日: {publishedDate}
                  </p>
                )}

                {/* Excerpt */}
                {source.excerpt && (
                  <p className="line-clamp-2 text-xs leading-relaxed text-foreground-secondary">
                    {source.excerpt}
                  </p>
                )}
              </div>

              {/* Index number */}
              <span className="shrink-0 text-xs font-medium text-foreground-tertiary">
                {index + 1}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
