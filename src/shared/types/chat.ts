interface PromptRequest {
    query: string;
    top_k?: number;
}

interface PromptResponse{
    response: string;
}

export interface ChatMessage{
    role: 'user' | 'assistant';
    content: string;
}