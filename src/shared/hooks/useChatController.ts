import {useState} from "react";
import type {ChatMessageProps, PromptRequest} from "@/shared/types/chat.ts";

export const useChatController = (url: string) => {

    const [messages, setMessages] = useState<ChatMessageProps[]>([
        {
            id: 1,
            role: 'user',
            content: '¡Hola! ¿Podrías explicarme qué es React?'
        },
        {
            id: 2,
            role: 'assistant',
            content: '¡Hola! React es una biblioteca de JavaScript de código abierto desarrollada por Meta para construir interfaces de usuario interactivas basadas en componentes.'
        },
        {
            id: 3,
            role: 'user',
            content: '¿Y qué es un Hook como useState?'
        },
        {
            id: 4,
            role: 'assistant',
            content: '`useState` es un Hook que te permite añadir estado a componentes funcionales de React, devolviendo el valor actual y una función para actualizarlo.'
        },
        {
            id: 5,
            role: 'user',
            content: '¡Excelente, muchas gracias por la explicación!'
        }
    ])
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