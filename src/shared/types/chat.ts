export interface ChatMessageProps {
  id: string
  role: 'user' | 'assistant'
  content: string
}

export interface SuggestionButtonProps {
  content: string
}
