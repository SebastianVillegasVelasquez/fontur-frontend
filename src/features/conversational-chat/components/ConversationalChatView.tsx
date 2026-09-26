import type {KeyboardEvent} from "react";
import {useRef, useState} from "react";
import type {ChatMessageProps} from '@/shared/types/chat.ts'
import {MdSend} from "react-icons/md";
import {ChatBubble} from "@/shared/components/ChatBubble.tsx";
import {useAutoScroll} from "@/shared/hooks/useAutoScroll.ts";
import {useChatController} from "@/shared/hooks/useChatController.ts";

function ConversationalChatView() {
    const [userInput, setUserInput] = useState<string>("")

    const {messages, sendMessage, isLoading} = useChatController("/api/v1/rag")

    const handleSendInput = async (): Promise<void> => {

        if (userInput.toString().trim() === "") {
            return;
        }

        const inputText = userInput
        setUserInput("")

        try {
            // Mock to POST data
            await sendMessage(inputText)

        } catch (error) {
            console.log(error)
        }
    }

    const handleKeyDown = async (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            console.log("Presione enter!")
            await handleSendInput();
        }
    };

    const refButton = useRef<HTMLDivElement>(null)
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    useAutoScroll(messages, refButton)

    return (
        <div className="min-h-screen w-full bg-[url('src/assets/muelle-fondo.avif')] bg-no-repeat bg-cover bg-center flex flex-col items-center justify-center
        overflow-hidden
        ">
            <div className="absolute inset-0 bg-black/10"/>

            <div
                className="  w-full max-w-4xl h-screen flex flex-col z-10 bg-[#FFFDF7] overflow-hidden border-r-2 border-l-2 border-[#2A2119]
                 shadow-[-10px_0_15px_-3px_rgba(0,0,0,0.1),10px_0_15px_-3px_rgba(0,0,0,0.1)]
                 ">
                <div className="w-full max-w-4xl h-25 flex flex-row items-center justify-between">

                    <div className="flex flex-row">

                        <div className="flex w-15 h-15 ml-10 mt-2 rounded-full border-black border-2 overflow-hidden">
                            <img className="w-full h-full object-cover"
                                 src="src/assets/mateo-circular.avif"
                                 alt="imagen tipo perfil de mateo"
                            />
                        </div>

                        <div className="flex">
                            <div className="px-3 pt-2">
                                <p className="font-bold italic text-2xl">Mateo, tu guía</p>
                                <span>Asistente del programa PCTUR</span>
                            </div>

                        </div>

                    </div>


                    <div className="flex mr-7 p-2 border-2 border-black rounded-3xl bg-[#FFC629]">
                        <p className="text-[13px] font-bold pr-2 pl-2">Componente 4 - Inglés</p>
                    </div>
                </div>
                <hr className="border-t-2 border-dashed border-[#E3C98A] mt-2"/>


                <div className="flex-1 p-4 overflow-y-auto">

                    {messages.map((message: ChatMessageProps) => (
                        <ChatBubble
                            key={message.id}
                            role={message.role}
                            content={message.content}
                            id={0}
                        ></ChatBubble>
                    ))}

                    {isLoading && <p>Llamando a los traductores...</p>}

                    <div ref={refButton}></div>
                </div>
                <hr className="border-t-2 border-dashed border-[#E3C98A] my-6"/>


                <div className="p-4 flex flex-row justify-center items-center">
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