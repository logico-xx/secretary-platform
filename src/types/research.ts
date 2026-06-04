export interface ResearchSource {
  url: string
  title: string
  excerpt: string
  publishedDate: string | null
}

export interface ResearchSummary {
  overview: string
  keyPoints: string[]
  details: string
  relatedTopics: string[]
}

export interface ResearchMetadata {
  optimizedQuery: string
  summary: ResearchSummary
  sources: ResearchSource[]
  searchDate: string
}

export interface ResearchResult {
  id: string
  query: string
  optimizedQuery: string
  summary: ResearchSummary
  sources: ResearchSource[]
  searchDate: string
  createdAt: string
}
