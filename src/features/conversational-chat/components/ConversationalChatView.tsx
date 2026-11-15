import type { KeyboardEvent } from 'react'
import { useRef, useState } from 'react'
import type { ChatMessageProps } from '@/shared/types/chat.ts'
import { ChatBubble } from '@/shared/components/ChatBubble.tsx'
import { useAutoScroll } from '@/shared/hooks/useAutoScroll.ts'
import muelleDia from '@/assets/fondo-sol.avif'
import { TiArrowRight } from 'react-icons/ti'
import defaultIcon from '@/assets/default-icon.png'

function ConversationalChatView({
  sendRequestCallback,
  messages,
  isLoading,
}: {
  sendRequestCallback: (query: string) => Promise<void>
  messages: Array<ChatMessageProps>
  isLoading: boolean
}) {
  const [userInput, setUserInput] = useState<string>('')

  function handleUpdateUserInput(value: string) {
    setUserInput(value)
  }

  const handleUserInput = async (): Promise<void> => {
    const aux = userInput
    setUserInput('')
    await sendRequestCallback(aux)
  }
  const handleKeyDown = async (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      const aux = userInput
      setUserInput('')
      await sendRequestCallback(aux)
    }
  }

  const refButton = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-expect-error
  useAutoScroll(messages, refButton)
  return (
    <div
      style={{ backgroundImage: `url(${muelleDia})` }}
      className="min-h-screen w-full bg-no-repeat bg-cover bg-center flex flex-col items-center justify-center overflow-hidden"
    >
      <div className="absolute min-h-screen inset-0 bg-black/10" />

      <div
        className="w-full max-w-5xl lg:max-w-4xl min-[1700px]:max-w-5xl h-screen flex flex-col z-10 bg-[#FFFDF7] overflow-hidden border-r-2 border-l-2 border-[#2A2119] text-[15px]
                 shadow-[-10px_0_3px_-3px_rgba(0,0,0,0.3),10px_0_3px_-3px_rgba(0,0,0,0.3)]
                 "
      >
        <div className="w-full max-w-5xl min-h-12 sm:min-h-16 flex flex-row items-center justify-between gap-2 py-1.5 sm:py-2">
          <div className="flex flex-row items-center min-w-0 flex-1">
            <div className="flex shrink-0 w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 ml-3 sm:ml-5 rounded-full border-black border-2 overflow-hidden">
              <img
                className="w-full h-full object-cover"
                src={defaultIcon}
                alt="Imagen del instructor"
              />
            </div>

            <div className="flex min-w-0">
              <div className="px-2 sm:px-3 min-w-0">
                <p className="font-bold italic text-sm sm:text-lg lg:text-xl leading-tight">
                  Tutor académico de turismo de Colombia
                </p>
                <span className="text-[10px] sm:text-xs lg:text-[13px]">
                  Asistente del programa PCTUR / fontur
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 mr-3 sm:mr-5 py-1 px-1.5 sm:py-1.5 border-2 border-black rounded-3xl bg-[#FFC629]">
            <p className="text-[10px] sm:text-xs font-bold px-1 sm:px-2 whitespace-nowrap">
              Inglés para el turismo
            </p>
          </div>
        </div>

        <hr className="border-t-2 border-dashed border-[#E3C98A]" />

        <div className="flex-1 p-4 overflow-y-auto">
          {messages.map((message: ChatMessageProps) => (
            <ChatBubble
              id={message.id}
              key={message.id}
              role={message.role}
              content={message.content}
              isPending={isLoading && message.role === 'assistant' && message.content === ''}
            ></ChatBubble>
          ))}

          <div ref={refButton}></div>
        </div>

        <hr className="border-t-2 border-dashed border-[#E3C98A]" />

        <div className="px-3 py-3 sm:p-4 flex flex-row justify-center items-center mx-1">
          <div className="flex-1">
            <input
              onKeyDown={(event) => handleKeyDown(event)}
              value={userInput}
              onChange={(event) => handleUpdateUserInput(event.target.value)}
              className="border-2 border-black bg-white w-full p-3 rounded-lg "
              placeholder={`Pregúntale a algo al tutor...`}
              type="text"
            />
          </div>

          <div className="flex ml-2">
            <button
              disabled={isLoading}
              onClick={() => handleUserInput()}
              className="hover:cursor-pointer border-2 border-black text-black p-2 bg-[#ffc524] rounded-md hover:opacity-75"
            >
              <TiArrowRight className="text-[30px]" />
            </button>
          </div>
        </div>
        <div className="w-full flex justify-center items-center mb-1 px-3">
          <p className="text-[11px] sm:text-[12px] text-center">
            Los resultados generados por IA pueden contener errores. Verifica la información antes
            de tomar decisiones.
          </p>
        </div>
      </div>
    </div>
  )
}

export default ConversationalChatView
