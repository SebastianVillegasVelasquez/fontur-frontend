import {useState} from "react";
import type {ChatMessageProps, PromptRequest, PromptResponse} from "@/shared/types/chat.ts";
import {apiClient} from "@/shared/lib/apiClient.ts";

export const useChatController = (url: string) => {

    const [messages, setMessages] = useState<ChatMessageProps[]>([])
    const [isLoading, setIsLoading] = useState<boolean>(false)

    const sendMessage = async (message: string): Promise<void> => {
        setIsLoading(true)

        setMessages((prev) => [...prev,
            {id: Date.now(), role: 'user', content: message}
        ])

        const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
        await delay(3000)

        const request: PromptRequest = {
            query: message,
            top_k: 5
        }

        try {

            const response = await apiClient.post<PromptResponse>(url, request)
            setMessages((prev) => [...prev,
                {id: Date.now(), role: 'assistant', content: response.data.response}
            ])

        } catch (error) {

            console.error(error)

        } finally {
            setIsLoading(false)
        }

    }


    return {messages, sendMessage, isLoading}

}