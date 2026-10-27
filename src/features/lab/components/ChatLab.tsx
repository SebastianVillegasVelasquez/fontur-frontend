import { useState } from 'react'
import ConversationalChatView from '@/features/conversational-chat/components/ConversationalChatView.tsx'
import { ConfigPanel } from '@/features/lab/components/ConfigPanel.tsx'
import { GoSidebarCollapse, GoSidebarExpand } from 'react-icons/go'
import { useCatalog } from '@/features/lab/hooks/useCatalog.ts'
import type { LabConfigRequest } from '@/features/lab/types/catalog-types.ts'
import { useChatController } from '@/shared/hooks/useChatController.ts'

/**
 * Root layout for the lab view. Renders the chat alongside a collapsible config panel.
 *
 * The panel uses `translateX` instead of `width` for the open/close animation to avoid
 * triggering layout reflow on `fixed` elements, which would cause momentary scrollbars.
 *
 * The toggle button sits at `z-30` to remain clickable above the semi-transparent
 * overlay (`absolute bg-black/10`) that ConversationalChatView renders internally.
 */
export const ChatLab = () => {
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(true)
  const { catalog, rawCatalog, isPending, isError, refetch } = useCatalog()
  const [labRequest, setLabRequest] = useState<LabConfigRequest>({
    query: '',
    strategy_name: 'sentence',
    chunk_size: 1024,
    chunk_overlap: 200,
  })
  const { messages, sendMessage, isLoading } = useChatController(
    `${import.meta.env.VITE_API_BASE_URL}/lab/evaluation`,
  )

  async function handleMakeRequest(query: string): Promise<void> {
    const updatedRequest = { ...labRequest, query }

    setLabRequest(updatedRequest)

    await sendMessage(updatedRequest)
  }

  return (
    <div className="h-screen overflow-hidden relative">
      <div
        className={`absolute inset-0 transition-all duration-300 ${
          isPanelOpen ? 'hidden sm:block sm:right-82.5' : ''
        }`}
      >
        <ConversationalChatView
          sendRequestCallback={handleMakeRequest}
          messages={messages}
          isLoading={isLoading}
        />
      </div>

      <div className="fixed right-2 top-2 z-30">
        <button
          type="button"
          className="text-xl bg-[#FFFDF7] border-2 border-[#2A2119] rounded-lg p-1.5 shadow-sm hover:bg-yellow-50 transition-colors mt-2"
          onClick={() => setIsPanelOpen((prev) => !prev)}
          aria-expanded={isPanelOpen}
          aria-controls="config-panel"
        >
          {isPanelOpen ? <GoSidebarCollapse /> : <GoSidebarExpand />}
        </button>
      </div>

      <div
        id="config-panel"
        className={`fixed top-0 right-0 h-full z-20 flex flex-col w-full sm:w-82.5 bg-[#FFFDF7] border-l-2 border-[#2A2119] overflow-y-auto transition-transform duration-300 ${
          isPanelOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {isPending && (
          <p className="p-4 text-sm text-gray-600">Cargando catálogo de configuración…</p>
        )}
        {isError && (
          <div className="p-4 text-sm text-red-700 flex h-screen justify-center items-center">
            No se pudo cargar el catálogo.{' '}
            <button type="button" className="underline font-bold" onClick={() => refetch()}>
              Reintentar
            </button>
          </div>
        )}
        {catalog && (
          <ConfigPanel
            catalog={catalog}
            rawCatalog={rawCatalog ?? []}
            callback={(field) => (value) => {
              setLabRequest((prev) => ({ ...prev, [field]: value }))
            }}
          />
        )}
      </div>
    </div>
  )
}
