'use client'

import { Alert, Badge, Button, Spinner } from '@/components/ui'
import { useWritingStyle } from '@/hooks/documents/useWritingStyle'
import type { WritingStyle } from '@/types/document'

interface WritingStyleAnalyzerProps {
  currentContent?: string
}

const SENTENCE_LENGTH_LABELS: Record<
  WritingStyle['sentenceLengthTendency'],
  string
> = {
  short: '短文傾向',
  medium: '中程度',
  long: '長文傾向',
}

const VOCABULARY_LABELS: Record<WritingStyle['vocabulary'], string> = {
  casual: 'カジュアル',
  formal: 'フォーマル',
  technical: '専門的',
  mixed: '混合',
}

const FORMALITY_WIDTH: Record<number, string> = {
  1: 'w-1/5',
  2: 'w-2/5',
  3: 'w-3/5',
  4: 'w-4/5',
  5: 'w-full',
}

function FormalityBar({ level }: { level: number }) {
  const clampedLevel = Math.min(5, Math.max(1, Math.round(level)))
  const widthClass = FORMALITY_WIDTH[clampedLevel] ?? 'w-3/5'

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-foreground-secondary">
          フォーマリティ
        </span>
        <span className="text-xs font-medium text-foreground">
          {clampedLevel} / 5
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-surface-secondary overflow-hidden">
        <div
          className={`h-full rounded-full bg-primary transition-all duration-300 ${widthClass}`}
        />
      </div>
      <div className="flex justify-between text-xs text-foreground-tertiary">
        <span>カジュアル</span>
        <span>フォーマル</span>
      </div>
    </div>
  )
}

function StyleDataView({ style }: { style: WritingStyle }) {
  return (
    <div className="space-y-5">
      <p className="text-xs text-foreground-secondary">
        <span className="font-medium text-foreground">{style.sampleCount}</span>
        件の文章から学習済み
      </p>

      <FormalityBar level={style.formalityLevel} />

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-border bg-surface-secondary p-3">
          <p className="text-xs text-foreground-tertiary mb-1">文章長の傾向</p>
          <p className="text-sm font-medium text-foreground">
            {SENTENCE_LENGTH_LABELS[style.sentenceLengthTendency]}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface-secondary p-3">
          <p className="text-xs text-foreground-tertiary mb-1">語彙スタイル</p>
          <p className="text-sm font-medium text-foreground">
            {VOCABULARY_LABELS[style.vocabulary]}
          </p>
        </div>
      </div>

      {style.characteristics.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-foreground-tertiary">文体の特徴</p>
          <div className="flex flex-wrap gap-1.5">
            {style.characteristics.map((char) => (
              <Badge key={char} variant="secondary" size="sm">
                {char}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function WritingStyleAnalyzer({
  currentContent = '',
}: WritingStyleAnalyzerProps) {
  const { writingStyle, isLoading, isAnalyzing, error, analyzeStyle } =
    useWritingStyle()

  const hasContent = currentContent.trim().length > 0

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">文体分析</h2>
          <p className="mt-0.5 text-xs text-foreground-tertiary">
            あなたの文章スタイルを AI が学習・分析します
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={!hasContent}
          loading={isAnalyzing}
          onClick={() => analyzeStyle(currentContent)}
        >
          文体を分析する
        </Button>
      </div>

      {error && (
        <Alert type="error" title="エラー" message={error} dismissible />
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner size="sm" className="text-foreground-tertiary" />
        </div>
      ) : writingStyle ? (
        <StyleDataView style={writingStyle} />
      ) : (
        !error && (
          <div className="flex min-h-[120px] items-center justify-center rounded-lg border border-border bg-surface-secondary">
            <p className="text-center text-sm text-foreground-tertiary px-6">
              まだ文体が学習されていません。文章を入力して分析を実行してください。
            </p>
          </div>
        )
      )}
    </div>
  )
}
