export type DocumentType = 'general' | 'email' | 'report' | 'proposal'

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  general: '一般文書',
  email: 'ビジネスメール',
  report: '報告書',
  proposal: '提案書',
}

export type SuggestionType = 'spelling' | 'grammar' | 'style' | 'structure'

export const SUGGESTION_TYPE_LABELS: Record<SuggestionType, string> = {
  spelling: '誤字脱字',
  grammar: '文法修正',
  style: '文体改善',
  structure: '構成提案',
}

export interface Suggestion {
  id: string
  type: SuggestionType
  original: string
  suggested: string
  explanation: string
}

export interface ProofreadResult {
  id: string
  title: string
  documentType: DocumentType
  original: string
  corrected: string
  suggestions: Suggestion[]
  createdAt: string
}

export interface StylePatterns {
  formalityLevel: number
  sentenceLengthTendency: 'short' | 'medium' | 'long'
  characteristics: string[]
  vocabulary: 'casual' | 'formal' | 'technical' | 'mixed'
}

export interface WritingStyle {
  id: string
  formalityLevel: number
  sentenceLengthTendency: 'short' | 'medium' | 'long'
  characteristics: string[]
  vocabulary: 'casual' | 'formal' | 'technical' | 'mixed'
  sampleCount: number
  updatedAt: string
}
