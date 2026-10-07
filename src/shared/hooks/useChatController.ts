import {useState} from "react";
import type {ChatMessageProps, PromptRequest} from "@/shared/types/chat.ts";

export const useChatController = (url: string) => {

    const [messages, setMessages] = useState<ChatMessageProps[]>([])
    const [isLoading, setIsLoading] = useState<boolean>(false)

    const sendMessage = async (message: string): Promise<void> => {
        setIsLoading(true)

        setMessages((prev) => [...prev,
            {id: Date.now(), role: 'user', content: message}
        ])

        const request: PromptRequest = {
            query: message,
            top_k: 5
        }

        try {

            const response = await fetch(url, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(request)
            })

            const reader = response.body!.getReader()
            const decoder = new TextDecoder()

            while (true) {
                const {done, value} = await reader.read()

                if (done) break;

                const chunk = decoder.decode(value, {stream: true})
                setMessages((prev) => [...prev,
                    {id: Date.now(), role: 'assistant', content: chunk}
                ])
            }


        } catch (error) {

            console.error(error)

        } finally {
            setIsLoading(false)
        }

    }


    return {messages, sendMessage, isLoading}

}