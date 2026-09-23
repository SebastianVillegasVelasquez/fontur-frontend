import {useRef, useState} from "react";
import type {ChatMessageProps} from '@/shared/types/chat.ts'
import {MdSend} from "react-icons/md";
import {ChatBubble} from "@/shared/components/ChatBubble.tsx";
import {useAutoScroll} from "@/shared/hooks/useAutoScroll.ts";
import {useChatController} from "@/shared/hooks/useChatController.ts";

function ConversationalChatView() {
    const [userInput, setUserInput] = useState<string>("")

    const {messages, sendMessage, isLoading, updateIsLoading} = useChatController("/api/v1/mock")

    const handleSendInput = (): void => {

        if (userInput.toString().trim() === "") {
            return;
        }

        try {
            // Mock to POST data
            sendMessage(userInput)

            setUserInput("")
        } catch (error) {
            console.log(error)
        }
    }

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            console.log("Presione enter!")
            handleSendInput();
        }
    };

    const refButton = useRef<HTMLDivElement>(null)
    useAutoScroll(messages, refButton)

    return (
        <div className="min-h-screen w-full bg-[#fef7e8] flex flex-col items-center justify-center
        overflow-hidden
        ">
            <div
                className="  w-full max-w-4xl h-screen flex flex-col  overflow-hidden ">
                <div className="flex-1 p-4 overflow-y-auto">

                    {messages.map((message: ChatMessageProps) => (
                        <ChatBubble
                            key={message.id}
                            role={message.role}
                            content={message.content} id={0}
                        ></ChatBubble>
                    ))}
                    <div ref={refButton}></div>
                </div>
                <div className="p-4 border-t flex flex-row justify-center items-center">
                    <div className="flex-1">
                        <input
                            onKeyDown={(event) => handleKeyDown(event)}
                            value={userInput}
                            onChange={(event) => setUserInput(event.target.value)}
                            className="border border-slate-800 bg-gray-750 w-full p-2 rounded-lg "
                            placeholder="Escribe un mensaje..."
                            type="text"/>
                    </div>
                    <div className="flex p-2 ">

                        <button
                            onClick={() => handleSendInput()}
                            className="hover:cursor-pointer text-black p-2 bg-[#ffc524] rounded">
                            <MdSend className="text-2xl"/>
                        </button>
                    </div>
                </div>
            </div>

        </div>
    )
}


export default ConversationalChatView;