import ConversationalChatView from '@/features/conversational-chat/components/ConversationalChatView.tsx'
import { useChatController } from '@/shared/hooks/useChatController.ts'

export const ChatPage = () => {
  const { messages, sendMessage, isLoading } = useChatController(
    `${import.meta.env.VITE_API_BASE_URL}/rag`,
  )

  return (
    <ConversationalChatView
      sendRequestCallback={sendMessage}
      messages={messages}
      isLoading={isLoading}
    />
  )
}
