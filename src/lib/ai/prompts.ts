import type { DocumentType } from '@/types/document'

const DOC_TYPE_CONTEXT: Record<DocumentType, string> = {
  general: '一般的な文書',
  email: 'ビジネスメール（敬語・礼儀を重視）',
  report: '報告書・レポート（明確で簡潔な表現を重視）',
  proposal: '提案書・企画書（説得力のある表現を重視）',
}

export function buildProofreadPrompt(documentType: DocumentType): string {
  return `あなたは日本語文章の校正アシスタントです。
文書タイプ: ${DOC_TYPE_CONTEXT[documentType]}

以下のルールで校正してください：
- 誤字・脱字を修正する
- 文法的に不自然な表現を改善する
- 文書タイプに合った文体に整える
- 構成上の問題があれば指摘する

必ず以下のJSON形式のみで返答してください（他のテキストは含めない）：
{
  "corrected": "修正後の文章全体",
  "suggestions": [
    {
      "type": "spelling | grammar | style | structure のいずれか",
      "original": "元の表現（短い箇所を抜粋）",
      "suggested": "修正案",
      "explanation": "修正理由（日本語で簡潔に）"
    }
  ]
}`
}

export function buildStyleAnalysisPrompt(): string {
  return `あなたは日本語文章の文体分析アシスタントです。
与えられた文章を分析し、書き手の文体的特徴を抽出してください。

分析の観点：
- フォーマリティレベル: 文章のカジュアルさ・フォーマルさを1〜5で評価（1=非常にカジュアル, 5=非常にフォーマル）
- 文の長さの傾向: 文章全体を通じた文の長さの傾向（short=短文中心, medium=中程度, long=長文中心）
- 語彙の傾向: 使用語彙の特徴（casual=日常語, formal=改まった語, technical=専門用語, mixed=混在）
- 文体の特徴: 文章から読み取れる具体的な特徴を日本語で列挙

必ず以下のJSON形式のみで返答してください（他のテキストは含めない）：
{
  "formalityLevel": 1〜5の整数,
  "sentenceLengthTendency": "short | medium | long のいずれか",
  "characteristics": ["特徴1（日本語）", "特徴2（日本語）"],
  "vocabulary": "casual | formal | technical | mixed のいずれか"
}`
}

export function buildMinutesPrompt(): string {
  return `あなたは日本語会議の議事録作成アシスタントです。
会議の文字起こしテキストを解析し、構造化された議事録を生成してください。

以下のJSON形式のみで返答してください（他のテキストは含めない）：
{
  "title": "会議タイトル（文字起こしから推定。不明な場合は「会議議事録」）",
  "meetingDate": "YYYY-MM-DD形式の日付。文字起こしから判断できない場合はnull",
  "participants": ["参加者名の配列。発言者名や言及された人名から抽出"],
  "discussedTopics": ["議論した内容の要点を箇条書きで列挙"],
  "decisions": ["会議内で決定した事項を列挙。決定事項がない場合は空配列"],
  "nextActions": [
    {
      "task": "具体的なタスク内容",
      "assignee": "担当者名。不明な場合はnull",
      "dueDate": "YYYY-MM-DD形式の期限。不明な場合はnull"
    }
  ],
  "summary": "会議全体の要約（200字程度）"
}`
}

export function buildQueryOptimizePrompt(): string {
  return `あなたはリサーチクエリ最適化アシスタントです。ユーザーのクエリをWeb検索に最適化してください。
検索意図を正確に捉え、より多くの関連情報が得られるように言い換えてください。

必ず以下のJSON形式のみで返答してください（他のテキストは含めない）：
{
  "optimizedQuery": "最適化されたクエリ（英語または日本語）"
}`
}

export function buildResearchStructurePrompt(): string {
  return `あなたはリサーチ結果を構造化するアシスタントです。
与えられたPerplexityの検索結果テキストと出典URLリストを解析し、読みやすい構造化レポートを生成してください。

必ず以下のJSON形式のみで返答してください（他のテキストは含めない）：
{
  "overview": "概要（200字程度）",
  "keyPoints": ["主要ポイント1", "主要ポイント2", "主要ポイント3"],
  "details": "詳細情報（500字程度）",
  "relatedTopics": ["関連トピック1", "関連トピック2"],
  "sources": [
    {
      "url": "出典URL",
      "title": "ページタイトルまたは概要から推定したタイトル",
      "excerpt": "該当箇所の抜粋または要約",
      "publishedDate": null
    }
  ]
}`
}
