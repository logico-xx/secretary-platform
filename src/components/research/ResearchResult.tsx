import { Badge } from '@/components/ui'
import type { ResearchResult as ResearchResultType } from '@/types/research'

interface ResearchResultProps {
  result: ResearchResultType
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${yyyy}/${mm}/${dd} ${hh}:${min}`
}

export function ResearchResult({ result }: ResearchResultProps) {
  const { summary, optimizedQuery, createdAt } = result

  return (
    <div className="flex flex-col gap-6">
      {/* Meta info */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-xs text-foreground-tertiary">
          「{optimizedQuery}」で検索
        </p>
        <p className="text-xs text-foreground-tertiary">
          {formatDate(createdAt)}
        </p>
      </div>

      {/* Overview */}
      <section>
        <h3 className="mb-2 text-sm font-semibold text-foreground">概要</h3>
        <p className="text-sm leading-relaxed text-foreground-secondary">
          {summary.overview}
        </p>
      </section>

      {/* Key points */}
      {summary.keyPoints.length > 0 && (
        <section>
          <h3 className="mb-2 text-sm font-semibold text-foreground">
            主要ポイント
          </h3>
          <ul className="flex flex-col gap-2">
            {summary.keyPoints.map((point, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span className="text-sm leading-relaxed text-foreground-secondary">
                  {point}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Details */}
      {summary.details && (
        <section>
          <h3 className="mb-2 text-sm font-semibold text-foreground">
            詳細情報
          </h3>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground-secondary">
            {summary.details}
          </p>
        </section>
      )}

      {/* Related topics */}
      {summary.relatedTopics.length > 0 && (
        <section>
          <h3 className="mb-2 text-sm font-semibold text-foreground">
            関連トピック
          </h3>
          <div className="flex flex-wrap gap-2">
            {summary.relatedTopics.map((topic, index) => (
              <Badge key={index} variant="default" size="sm">
                {topic}
              </Badge>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
