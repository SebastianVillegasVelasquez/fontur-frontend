import type {ChatMessageProps} from "@/shared/types/chat.ts";
import type {JSX} from "react";

export function ChatBubble({role, content}: ChatMessageProps): JSX.Element {

    return role === 'user'
        ? <UserMessage content={content}/>
        : <AssistantMessage content={content}/>


}

function UserMessage({content}: { content: string }) {
    return (
        <div className="flex justify-end pt-4 pb-4">
            <div
                className="max-w-[80%] border-3 border-[#ffc524]  p-4 rounded-2xl bg-[#ffe9bd] text-black ">
                <p>
                    {content}
                </p>
                <span className="text-[10px] text-slate-400 block mt-1 text-left">

                            </span>
            </div>

        </div>
    )
}

function AssistantMessage({content}: { content: string }) {
    return (
        <div className="flex justify-start">
            <div
                className="max-w-[80%] p-3.5">
                <p>{content}</p>
            </div>
        </div>
    )
}