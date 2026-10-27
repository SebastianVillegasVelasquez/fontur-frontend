import { useState } from 'react'
import type { ChatMessageProps } from '@/shared/types/chat.ts'
import type { LabConfigRequest } from '@/features/lab/types/catalog-types.ts'

export const useChatController = (url: string) => {
  const [messages, setMessages] = useState<ChatMessageProps[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)

  const sendMessage = async (request: LabConfigRequest): Promise<void> => {
    setIsLoading(true)

    const assistantMessageId = crypto.randomUUID()

    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: 'user', content: request.query },
      { id: assistantMessageId, role: 'assistant', content: '' },
    ])

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      })

      if (!response.ok) throw new Error(`Server error: ${response.status}`)
      if (!response.body) throw new Error('The server sent an empty response')

      const reader = response.body!.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()

        if (done) break

        const chunk = decoder.decode(value, { stream: true })

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId ? { ...msg, content: msg.content + chunk } : msg,
          ),
        )
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return { messages, sendMessage, isLoading }
}
