export interface PromptRequest {
    query: string;
    top_k?: number;
}

export interface PromptResponse {
    response: string;
}

export interface ChatMessageProps {
    id: number
    role: 'user' | 'assistant';
    content: string;
}

export interface SuggestionButtonProps {
    content: string
}

