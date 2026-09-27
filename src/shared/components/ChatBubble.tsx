import type {ChatMessageProps} from "@/shared/types/chat.ts";
import mateoAvatar from "@/assets/mateo-circular.avif";
import type {JSX} from "react";

export function ChatBubble({role, content}: ChatMessageProps): JSX.Element {

    return role === 'user'
        ? <UserMessage content={content}/>
        : <AssistantMessage content={content}/>


}

function UserMessage({content}: { content: string }) {
    return (
        <div className="flex justify-end pt-4 pb-4 mr-4 mb-1">
            <div
                className="max-w-[80%] border-2 border-[#2A2119] p-3 rounded-br-sm rounded-2xl bg-[#FFE3A3] text-black ">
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
        <div className="flex items-start justify-start ml-4 mb-1">
            <div className="flex shrink-0 w-10 h-10 mr-3 rounded-full border-2 border-[#2A2119] overflow-hidden">
                <img
                    className="w-full h-full object-cover"
                    src={mateoAvatar}
                    alt=""
                />
            </div>
            <div className="max-w-[75%] p-3 rounded-tl-sm rounded-2xl border-2 border-[#2A2119] bg-white">
                <p>{content}</p>
            </div>
        </div>
    )
}