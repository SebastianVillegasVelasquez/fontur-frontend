import type { RefObject } from 'react'
import { useEffect } from 'react'
import type { ChatMessageProps } from '@/shared/types/chat.ts'

export function useAutoScroll(messages: ChatMessageProps[], ref: RefObject<HTMLDivElement> | null) {
  useEffect(() => {
    ref?.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, ref])
}
