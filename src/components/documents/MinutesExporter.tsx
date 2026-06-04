'use client'

import { Button } from '@/components/ui'
import type { Minutes } from '@/types/minutes'

interface MinutesExporterProps {
  minutes: Minutes
}

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function buildMarkdown(minutes: Minutes): string {
  const { metadata } = minutes

  const meetingDate = metadata.meetingDate
    ? new Date(metadata.meetingDate).toLocaleDateString('ja-JP')
    : '不明'

  const participantsLine =
    metadata.participants.length > 0
      ? metadata.participants.join(', ')
      : 'なし'

  const topicsSection =
    metadata.discussedTopics.length > 0
      ? metadata.discussedTopics.map((t) => `- ${t}`).join('\n')
      : '- なし'

  const decisionsSection =
    metadata.decisions.length > 0
      ? metadata.decisions.map((d) => `- ${d}`).join('\n')
      : '- なし'

  const actionsRows =
    metadata.nextActions.length > 0
      ? metadata.nextActions
          .map(
            (a) =>
              `| ${a.task} | ${a.assignee ?? '-'} | ${a.dueDate ?? '-'} |`,
          )
          .join('\n')
      : '| - | - | - |'

  return `# ${minutes.title}

**日時:** ${meetingDate}
**参加者:** ${participantsLine}

## 議論内容
${topicsSection}

## 決定事項
${decisionsSection}

## ネクストアクション
| タスク | 担当者 | 期限 |
|--------|--------|------|
${actionsRows}

## 要約
${metadata.summary || 'なし'}
`
}

function buildWordHtml(minutes: Minutes): string {
  const { metadata } = minutes
  const meetingDate = metadata.meetingDate
    ? new Date(metadata.meetingDate).toLocaleDateString('ja-JP')
    : '不明'

  const participantsHtml =
    metadata.participants.length > 0
      ? metadata.participants.map((p) => `<li>${p}</li>`).join('')
      : '<li>なし</li>'

  const topicsHtml =
    metadata.discussedTopics.length > 0
      ? metadata.discussedTopics.map((t) => `<li>${t}</li>`).join('')
      : '<li>なし</li>'

  const decisionsHtml =
    metadata.decisions.length > 0
      ? metadata.decisions.map((d) => `<li>${d}</li>`).join('')
      : '<li>なし</li>'

  const actionsRows =
    metadata.nextActions.length > 0
      ? metadata.nextActions
          .map(
            (a) =>
              `<tr><td>${a.task}</td><td>${a.assignee ?? '-'}</td><td>${a.dueDate ?? '-'}</td></tr>`,
          )
          .join('')
      : '<tr><td>-</td><td>-</td><td>-</td></tr>'

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office"
    xmlns:w="urn:schemas-microsoft-com:office:word"
    xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
    <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]-->
    <style>
      body { font-family: 'Hiragino Kaku Gothic Pro', 'Yu Gothic', Meiryo, sans-serif; font-size: 11pt; color: #000; margin: 2cm; }
      h1 { font-size: 18pt; font-weight: bold; margin-bottom: 4pt; }
      h2 { font-size: 13pt; font-weight: bold; border-bottom: 1px solid #888; padding-bottom: 3pt; margin-top: 18pt; margin-bottom: 6pt; }
      p.meta { font-size: 10pt; color: #555; margin: 2pt 0; }
      ul { margin: 4pt 0 4pt 20pt; padding: 0; }
      li { margin-bottom: 3pt; }
      table { border-collapse: collapse; width: 100%; margin-top: 6pt; }
      th { background: #f0f0f0; border: 1px solid #bbb; padding: 5pt 8pt; font-size: 10pt; text-align: left; }
      td { border: 1px solid #bbb; padding: 5pt 8pt; font-size: 10pt; }
      .summary { background: #f9f9f9; border-left: 3px solid #888; padding: 8pt 12pt; margin-top: 6pt; font-size: 10.5pt; line-height: 1.6; }
    </style>
  </head>
  <body>
    <h1>${minutes.title}</h1>
    <p class="meta">日時: ${meetingDate}</p>

    <h2>参加者</h2>
    <ul>${participantsHtml}</ul>

    <h2>議論内容</h2>
    <ul>${topicsHtml}</ul>

    <h2>決定事項</h2>
    <ul>${decisionsHtml}</ul>

    <h2>ネクストアクション</h2>
    <table>
      <tr><th>タスク</th><th>担当者</th><th>期限</th></tr>
      ${actionsRows}
    </table>

    <h2>要約</h2>
    <div class="summary">${metadata.summary || 'なし'}</div>
  </body>
</html>`
}

function WordIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M3.5 4.5l1.5 5 2-3.5 2 3.5 1.5-5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function MarkdownIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1" y="3" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M3.5 9V5l2 2 2-2v4M10.5 9V7l-1.5 1.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function TextIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M2 3h10M2 7h10M2 11h6"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function PrintIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="3" y="1" width="8" height="5" rx="0.5" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M3 6H1.5A.5.5 0 0 0 1 6.5v4a.5.5 0 0 0 .5.5H3M11 6h1.5a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5H11"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <rect x="3" y="8" width="8" height="5" rx="0.5" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M5 10.5h4M5 12h3"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function MinutesExporter({ minutes }: MinutesExporterProps) {
  function handleMarkdownDownload() {
    const content = buildMarkdown(minutes)
    const safeName = minutes.title.replace(/[/\\?%*:|"<>]/g, '-')
    downloadFile(content, `${safeName}.md`, 'text/markdown;charset=utf-8')
  }

  function handleTextDownload() {
    const safeName = minutes.title.replace(/[/\\?%*:|"<>]/g, '-')
    downloadFile(
      minutes.formattedText,
      `${safeName}.txt`,
      'text/plain;charset=utf-8',
    )
  }

  function handleWordDownload() {
    const content = buildWordHtml(minutes)
    const safeName = minutes.title.replace(/[/\\?%*:|"<>]/g, '-')
    downloadFile(content, `${safeName}.doc`, 'application/msword;charset=utf-8')
  }

  function handlePrint() {
    window.print()
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleMarkdownDownload}
        leftIcon={<MarkdownIcon />}
      >
        Markdown
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleTextDownload}
        leftIcon={<TextIcon />}
      >
        Plain Text
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleWordDownload}
        leftIcon={<WordIcon />}
      >
        Word
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handlePrint}
        leftIcon={<PrintIcon />}
      >
        PDF
      </Button>
    </div>
  )
}
