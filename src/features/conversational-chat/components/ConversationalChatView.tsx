import type {JSX} from "react";
import {useState} from "react";
import type {ChatMessage} from '@/shared/types/chat.ts'
import {MdSend} from "react-icons/md";

function ConversationalChatView() {

    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            "id": 1,
            "role": "assistant",
            "content": "Hello! How can I help you today?"
        },
        {
            "id": 2,
            "role": "user",
            "content": "Necesito que me ayudes a crear un chatbot con Next.js y TypeScript"
        },
        {
            "id": 3,
            "role": "assistant",
            "content": "Sure, I can help you with that. What kind of chatbot do you want to create?"
        },
        {
            "id": 4,
            "role": "user",
            "content": "Quiero que sea un chatbot de atención al cliente que use la API de OpenAI y guarde el historial en una base de datos."
        },
        {
            "id": 5,
            "role": "assistant",
            "content": "Perfecto. Para eso podemos usar la biblioteca Vercel AI SDK, que facilita la integración de OpenAI con Next.js, y una base de datos como PostgreSQL o MongoDB para el historial. ¿Tienes alguna preferencia de base de datos?"
        }
    ])

    const [userInput, setUserInput] = useState<string>("")
    const [isLoading, setIsLoading] = useState<boolean>(false)

    const renderUserMessage = (message: string, index: number): JSX.Element => {
        return (
            <div className="flex justify-end pt-4 pb-4" key={index}>
                <div
                    className="max-w-[80%]  p-4 rounded-2xl bg-blue-900">
                    <p>
                        {message}
                    </p>
                    <span className="text-[10px] text-slate-400 block mt-1 text-left">

                            </span>
                </div>

            </div>
        )
    }
    const renderAssistantMessage = (message: string, index: number): JSX.Element => {
        return (
            <div className="flex justify-start" key={index}>
                <div
                    className="max-w-[80%] bg-gray-800 p-3.5 rounded-2xl  border border-slate-700/50 shadow-sm">
                    <p>{message}</p>
                </div>
            </div>
        )
    }
    const renderMessages = (message: ChatMessage): JSX.Element => {
        if (message.role == 'user') {
            return renderUserMessage(message.content, message.id)
        } else {
            return renderAssistantMessage(message.content, message.id)
        }
    }
    const handleSendInput = (): void => {
        try {
            // Mock to POST data
            setMessages((prev) => [...prev,
                {id:6, role: 'user', content : userInput}
            ])
            setUserInput("")
        } catch (error){
            console.log(error)
        }
    }

    return (
        <div className="min-h-screen w-full
        bg-gray-900 flex flex-col items-center justify-center  text-white
        overflow-hidden
        ">
            <div
                className="border border-slate-700 w-full max-w-4xl h-[95vh] flex flex-col rounded-xl overflow-hidden bg-gray-800">
                <div className="flex-1 p-4 overflow-y-auto">

                    {messages.map((message: ChatMessage) => {
                        return renderMessages(message)
                    })}

                </div>
                <div className="p-4 border-t border-slate-700 flex flex-row justify-center items-center">
                    <div className="flex-1">
                        <input
                            value={userInput}
                            onChange={(event) => setUserInput(event.target.value)}
                            className="border border-slate-800 bg-gray-750 w-full p-2 rounded-lg text-white"
                            placeholder="Escribe un mensaje..."
                            type="text"/>
                    </div>
                    <div className="flex p-2 ">
                        <button
                            onClick={() => handleSendInput()}
                            className="hover:cursor-pointer">
                            <MdSend className="text-2xl"/>
                        </button>
                    </div>
                </div>
            </div>

        </div>
    )
}


export default ConversationalChatView;