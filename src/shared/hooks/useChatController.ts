import {useState} from "react";
import type {ChatMessageProps} from "@/shared/types/chat.ts";
import {buildMockMessages} from "@/features/conversational-chat/types/mockConversation.ts";

export const useChatController = (url: string) => {

    const [messages, setMessages] = useState<ChatMessageProps[]>(buildMockMessages())
    const [isLoading, setIsLoading] = useState<boolean>(false)

    const sendMessage = (message: string): void => {

        setMessages((prev) => [...prev,
            {id: 1000, role: 'user', content: message}
        ])
    }

    const updateIsLoading = (flag: boolean) => {
        setIsLoading(flag)
    }


    return {messages, sendMessage, isLoading, updateIsLoading}

}