import type {RefObject} from "react";
import {useEffect} from "react";
import type {ChatMessage} from '@/shared/types/chat.ts'

export function useAutoScroll(messages: ChatMessage[], ref: RefObject<HTMLDivElement> | null) {
    useEffect(() => {
        ref?.current?.scrollIntoView({behavior: 'smooth'})
    }, [messages])
}