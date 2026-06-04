'use client'

import { useState } from 'react'
import type { DocumentType, ProofreadResult } from '@/types/document'

export function useProofread() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ProofreadResult | null>(null)

  async function proofread(
    content: string,
    documentType: DocumentType,
  ): Promise<void> {
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/documents/proofread', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, documentType }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { message?: string }).message ??
            `サーバーエラーが発生しました (${res.status})`,
        )
      }

      const data: ProofreadResult = await res.json()
      setResult(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '予期しないエラーが発生しました',
      )
    } finally {
      setIsLoading(false)
    }
  }

  function reset(): void {
    setResult(null)
    setError(null)
  }

  return { isLoading, error, result, proofread, reset }
}
