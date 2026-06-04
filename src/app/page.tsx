'use client'

import { useState } from 'react'
import {
  Button,
  Input,
  Textarea,
  Badge,
  Spinner,
  Card,
  Modal,
  Alert,
  Select,
  Tabs,
} from '@/components/ui'

const tabItems = [
  { id: 'overview', label: 'Overview' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'disabled', label: 'Disabled', disabled: true },
]

const selectOptions = [
  { value: 'gpt4', label: 'GPT-4o' },
  { value: 'claude', label: 'Claude 3.5' },
  { value: 'gemini', label: 'Gemini 1.5' },
  { value: 'perplexity', label: 'Perplexity' },
]

export default function Home() {
  const [modalOpen, setModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [selectValue, setSelectValue] = useState<string>('')
  const [multiValue, setMultiValue] = useState<string[]>([])
  const [textValue, setTextValue] = useState('')

  return (
    <div className="min-h-screen bg-background text-foreground px-8 py-12">
      <div className="mx-auto max-w-3xl space-y-12">
        <header>
          <h1 className="text-foreground">AI 秘書 — UIコンポーネント</h1>
          <p className="mt-2 text-foreground-secondary text-sm">Ticket #02 visual test</p>
        </header>

        {/* Buttons */}
        <section className="space-y-4">
          <h2 className="text-foreground text-base font-semibold">Button</h2>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
          </div>
        </section>

        <div className="separator" />

        {/* Badges */}
        <section className="space-y-4">
          <h2 className="text-foreground text-base font-semibold">Badge</h2>
          <div className="flex flex-wrap gap-2">
            <Badge variant="default">Default</Badge>
            <Badge variant="primary">Primary</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="destructive">Destructive</Badge>
            <Badge variant="high">High</Badge>
            <Badge variant="medium">Medium</Badge>
            <Badge variant="low">Low</Badge>
            <Badge variant="secondary">Secondary</Badge>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <Badge size="sm">Small</Badge>
            <Badge size="md">Medium</Badge>
            <Badge variant="primary" removable onRemove={() => {}}>Removable</Badge>
          </div>
        </section>

        <div className="separator" />

        {/* Spinners */}
        <section className="space-y-4">
          <h2 className="text-foreground text-base font-semibold">Spinner</h2>
          <div className="flex items-center gap-6">
            <Spinner size="xs" />
            <Spinner size="sm" />
            <Spinner size="md" />
            <Spinner size="lg" />
            <Spinner size="md" className="text-primary" />
            <Spinner size="md" className="text-success" />
            <Spinner size="md" className="text-destructive" />
          </div>
        </section>

        <div className="separator" />

        {/* Inputs */}
        <section className="space-y-4">
          <h2 className="text-foreground text-base font-semibold">Input</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="タスク名" placeholder="例: 週次レポート作成" />
            <Input label="メールアドレス" type="email" placeholder="you@example.com" />
            <Input label="エラー状態" placeholder="入力してください" error="このフィールドは必須です" />
            <Input label="ヒント付き" placeholder="検索..." hint="キーワードを入力してください" />
          </div>
        </section>

        <div className="separator" />

        {/* Textarea */}
        <section className="space-y-4">
          <h2 className="text-foreground text-base font-semibold">Textarea</h2>
          <Textarea
            label="メモ"
            placeholder="内容を入力してください..."
            value={textValue}
            onChange={(e) => setTextValue(e.target.value)}
            maxLength={200}
            autoResize
          />
        </section>

        <div className="separator" />

        {/* Select */}
        <section className="space-y-4">
          <h2 className="text-foreground text-base font-semibold">Select</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="AIモデル"
              options={selectOptions}
              value={selectValue}
              onChange={(v) => setSelectValue(v as string)}
            />
            <Select
              label="モデル（検索可能）"
              options={selectOptions}
              value={selectValue}
              onChange={(v) => setSelectValue(v as string)}
              searchable
            />
            <Select
              label="複数選択"
              options={selectOptions}
              value={multiValue}
              onChange={(v) => setMultiValue(v as string[])}
              multiple
            />
          </div>
        </section>

        <div className="separator" />

        {/* Tabs */}
        <section className="space-y-4">
          <h2 className="text-foreground text-base font-semibold">Tabs</h2>
          <Tabs tabs={tabItems} activeTab={activeTab} onChange={setActiveTab} />
          <p className="text-sm text-foreground-secondary">Active: {activeTab}</p>
        </section>

        <div className="separator" />

        {/* Alerts */}
        <section className="space-y-4">
          <h2 className="text-foreground text-base font-semibold">Alert</h2>
          <div className="space-y-3">
            <Alert type="info" title="情報" message="タスクが正常に同期されました。" />
            <Alert type="success" title="完了" message="文章校正が完了しました。結果を確認してください。" dismissible onDismiss={() => {}} />
            <Alert type="warning" message="APIキーの有効期限が近づいています。" />
            <Alert type="error" title="エラー" message="接続に失敗しました。ネットワークを確認してください。" />
          </div>
        </section>

        <div className="separator" />

        {/* Cards */}
        <section className="space-y-4">
          <h2 className="text-foreground text-base font-semibold">Card</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <p className="text-sm text-foreground-secondary">標準カード</p>
            </Card>
            <Card hover>
              <p className="text-sm text-foreground-secondary">ホバーエフェクト</p>
            </Card>
            <Card
              header={<span className="text-sm font-medium text-foreground">ヘッダー付き</span>}
              footer={<span className="text-xs text-foreground-tertiary">フッター</span>}
            >
              <p className="text-sm text-foreground-secondary">本文エリア</p>
            </Card>
            <Card clickable hover onClick={() => setModalOpen(true)}>
              <p className="text-sm text-foreground-secondary">クリックしてモーダルを開く →</p>
            </Card>
          </div>
        </section>

        <div className="separator" />

        {/* Modal */}
        <section className="space-y-4">
          <h2 className="text-foreground text-base font-semibold">Modal</h2>
          <Button variant="outline" onClick={() => setModalOpen(true)}>
            モーダルを開く
          </Button>
          <Modal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            title="タスクを追加"
            description="新しいタスクの詳細を入力してください"
          >
            <div className="space-y-4">
              <Input label="タスク名" placeholder="例: 週次レポート作成" />
              <Textarea label="説明" placeholder="タスクの詳細..." rows={3} />
              <div className="flex justify-end gap-3">
                <Button variant="ghost" onClick={() => setModalOpen(false)}>キャンセル</Button>
                <Button variant="primary" onClick={() => setModalOpen(false)}>追加</Button>
              </div>
            </div>
          </Modal>
        </section>
      </div>
    </div>
  )
}
