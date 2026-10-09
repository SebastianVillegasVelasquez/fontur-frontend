import type {KeyboardEvent} from "react";
import {useRef, useState} from "react";
import type {ChatMessageProps} from '@/shared/types/chat.ts'
import {ChatBubble} from "@/shared/components/ChatBubble.tsx";
import {useAutoScroll} from "@/shared/hooks/useAutoScroll.ts";
import {useChatController} from "@/shared/hooks/useChatController.ts";
import muelleDia from "@/assets/fondo-sol.avif";
import {TiArrowRight} from "react-icons/ti";
import {SuggestionButton} from "@/shared/components/SuggestionButton.tsx";
import defaultIcon from "@/assets/default-icon.png";


function ConversationalChatView() {
    const [userInput, setUserInput] = useState<string>("")

    const {messages, sendMessage, isLoading} = useChatController(`${import.meta.env.VITE_API_BASE_URL}/rag`)

    // TODO
    //This "guia" variable must be data came from backend, it is just testing
    const guia = "Tutor académico de turismo de Colombia"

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
        <div
            style={{backgroundImage: `url(${muelleDia})`}}
            className="min-h-screen w-full bg-no-repeat bg-cover bg-center flex flex-col items-center justify-center overflow-hidden"
        >
            <div className="absolute min-h-screen inset-0 bg-black/10"/>

            <div
                className="w-full max-w-5xl h-screen flex flex-col z-10 bg-[#FFFDF7] overflow-hidden border-r-2 border-l-2 border-[#2A2119] text-[15px]
                 shadow-[-10px_0_3px_-3px_rgba(0,0,0,0.3),10px_0_3px_-3px_rgba(0,0,0,0.3)]
                 ">
                <div className="w-full max-w-5xl min-h-14 sm:h-25 flex flex-row items-center justify-between py-2 sm:py-0">

                    <div className="flex flex-row items-center min-w-0 flex-1">

                        <div className="flex shrink-0 w-11 h-11 sm:w-15 sm:h-15 ml-3 sm:ml-6 mt-1 sm:mt-2 rounded-full border-black border-2 overflow-hidden">
                            <img className="w-full h-full object-cover"
                                 src={defaultIcon}
                                 alt="imagen tipo perfil de mateo"
                            />
                        </div>

                        <div className="flex min-w-0">
                            <div className="px-2 sm:px-3 pt-1 sm:pt-2 min-w-0">
                                <p className="font-bold italic text-base sm:text-2xl leading-tight">{guia}</p>
                                <span className="text-[11px] sm:text-[14px]">Asistente del programa PCTUR / fontur</span>
                            </div>

                        </div>

                    </div>


                    <div className="flex shrink-0 mr-3 sm:mr-7 p-1.5 sm:p-2 border-2 border-black rounded-3xl bg-[#FFC629]">
                        <p className="text-[11px] sm:text-[13px] font-bold px-1 sm:px-2 whitespace-nowrap">Inglés para el turismo</p>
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

                <div className="ml-3 sm:ml-5 mb-3 flex flex-wrap gap-y-2">
                    <SuggestionButton content="Practicar despedidas"/>
                    <SuggestionButton content="¿Cómo deletreo mi nombre?"/>
                    <SuggestionButton content="Presentar a un compañero"/>
                </div>
                <hr className="border-t-2 border-dashed border-[#E3C98A]"/>

                <div className="px-3 py-3 sm:p-4 flex flex-row justify-center items-center mx-1">
                    <div className="flex-1">
                        <input

                            onKeyDown={(event) => handleKeyDown(event)}
                            value={userInput}
                            onChange={(event) => setUserInput(event.target.value)}
                            className="border-2 border-black bg-white w-full p-3 rounded-lg "
                            placeholder={`Pregúntale a algo al tutor...`}
                            type="text"/>
                    </div>


                    <div className="flex ml-2">
                        <button
                            onClick={() => handleSendInput()}
                            className="hover:cursor-pointer border-2 border-black text-black p-2 bg-[#ffc524] rounded-md hover:opacity-75">
                            <TiArrowRight className="text-[30px]"/>
                        </button>
                    </div>
                </div>
                <div className="w-full flex justify-center items-center mb-1 px-3">
                    <p className="text-[11px] sm:text-[12px] text-center">Los resultados generados por IA pueden contener errores. Verifica la
                        información antes de tomar decisiones.</p>
                </div>
            </div>

        </div>
    )
}


export default ConversationalChatView;