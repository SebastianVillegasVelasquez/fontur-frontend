interface PromptRequest {
    query: string;
    top_k?: number;
}

interface PromptResponse{
    response: string;
}

export interface ChatMessage{
    id: number
    role: 'user' | 'assistant';
    content: string;
}