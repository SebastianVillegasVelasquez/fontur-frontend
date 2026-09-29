import type {ChatMessageProps} from "@/shared/types/chat.ts";
import defaultIcon from "@/assets/default-icon.png";
import type {JSX} from "react";

export function ChatBubble({role, content}: ChatMessageProps): JSX.Element {

    return role === 'user'
        ? <UserMessage content={content}/>
        : <AssistantMessage content={content}/>


}

function UserMessage({content}: { content: string }) {
    return (
        <div className="flex justify-end pt-3 pb-3 sm:pt-4 sm:pb-4 mr-2 sm:mr-4 mb-1">
            <div
                className="max-w-[85%] sm:max-w-[80%] border-2 border-[#2A2119] p-3 rounded-br-sm rounded-2xl bg-[#FFE3A3] text-black ">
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
        <div className="flex items-start justify-start ml-2 sm:ml-4 mb-1">
            <div className="flex shrink-0 w-9 h-9 sm:w-10 sm:h-10 mr-2 sm:mr-3 rounded-full border-2 border-[#2A2119] overflow-hidden">
                <img
                    className="w-full h-full object-cover"
                    src={defaultIcon}
                    alt=""
                />
            </div>
            <div className="max-w-[80%] sm:max-w-[75%] p-3 rounded-tl-sm rounded-2xl border-2 border-[#2A2119] bg-white">
                <p>{content}</p>
            </div>
        </div>
    )
}