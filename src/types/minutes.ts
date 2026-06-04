export interface ActionItem {
  task: string
  assignee: string | null
  dueDate: string | null
}

export interface MinutesMetadata {
  transcriptId: string
  meetingDate: string | null
  participants: string[]
  discussedTopics: string[]
  decisions: string[]
  nextActions: ActionItem[]
  summary: string
}

export interface Minutes {
  id: string
  title: string
  transcription: string
  formattedText: string
  metadata: MinutesMetadata
  createdAt: string
  updatedAt: string | null
}
