export interface ChatMessageProps {
  id: number
  role: 'user' | 'assistant'
  content: string
}

export interface SuggestionButtonProps {
  content: string
}
