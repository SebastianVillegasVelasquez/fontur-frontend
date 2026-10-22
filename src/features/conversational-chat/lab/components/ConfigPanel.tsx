import type {
  CatalogDOMVisualized,
  LabConfigOptions,
} from '@/features/conversational-chat/lab/types/catalog-types.ts'
import { StrategyField } from '@/features/conversational-chat/lab/components/StrategyField.tsx'
import { ChunkingParameters } from '@/features/conversational-chat/lab/components/ChunkingParameters.tsx'
import { TextAreaFeedBack } from '@/features/conversational-chat/lab/components/TextAreaFeedback.tsx'
import type { Dispatch, SetStateAction } from 'react'
import { useState } from 'react'

/**
 * Sidebar panel that exposes RAG configuration controls to the user.
 * Renders strategy selection and numeric chunking parameters as radio groups.
 */
export const ConfigPanel = ({ catalog }: { catalog: CatalogDOMVisualized }) => {
  const [labConfig, setLabConfig] = useState<LabConfigOptions>({
    strategyName: 'sentence',
    chunkSize: 1024,
    chunkOverlap: 200,
  })

  function makeUpdateHandler<T>(setConfig: Dispatch<SetStateAction<T>>) {
    return function updateHandler<K extends keyof T>(field: K) {
      return (value: T[K]) => {
        console.log(value)
        setConfig((prev) => ({ ...prev, [field]: value }))
      }
    }
  }

  return (
    <>
      <aside className="flex flex-col">
        <div className="w-full">
          <div className="ml-4 mt-4">
            <div className="w-fit p-1.5 border-2 border-black rounded-3xl bg-[#FFC629] mb-2">
              <p className="text-[11px] font-bold px-1 whitespace-nowrap">
                Parametrización del tutor académico
              </p>
            </div>

            <div>
              <p className="italic text-lg font-bold">Ajusta como busca el tutor</p>
            </div>
          </div>
          <hr className="border-t-2 border-dashed border-[#E3C98A] mt-2 w-full" />
        </div>

        <div>
          <div className="ml-4 mt-4 mr-3">
            <fieldset>
              <legend className="font-bold text-[15px] mb-1.5">Estrategia del corte</legend>
              <StrategyField
                name={'Chunking strategy'}
                strategies={catalog.strategies}
                callback={makeUpdateHandler(setLabConfig)('strategyName')}
              />
            </fieldset>
          </div>
          <div className="ml-4 mt-4 mr-3">
            <fieldset>
              <legend className="font-bold text-[15px] mb-1.5">
                Tamaño del fragmento <span className="font-normal italic">(tokens)</span>
              </legend>
              <ChunkingParameters
                inputName="chunk_size"
                chunkingParameters={catalog.chunkSizes}
                callback={makeUpdateHandler(setLabConfig)('chunkSize')}
              />
            </fieldset>
          </div>
          <div className="ml-4 mt-4 mr-3">
            <fieldset>
              <legend className="font-bold text-[15px] mb-1.5">
                Tamaño de solapamiento<span className="font-normal italic">(tokens)</span>
              </legend>
              <ChunkingParameters
                chunkingParameters={catalog.chunkOverlaps}
                inputName="chunk_overlap"
                callback={makeUpdateHandler(setLabConfig)('chunkOverlap')}
              />
            </fieldset>
          </div>
          <div className="ml-4 mt-4 mr-3 mb-4 text-center">
            <div className="border-2 rounded-2xl border-dashed border-[#E3C98A] p-3 text-[13px]">
              <p>
                Activa:
                <span className="font-bold text-sm">
                  {labConfig?.strategyName} · {labConfig?.chunkSize} · {labConfig?.chunkOverlap}
                </span>
                <span className="block">
                  <b>Se aplica a tu próxima pregunta.</b>
                </span>
              </p>
            </div>
          </div>
        </div>
        <div className="w-full bg-[#FFE3A3] border-t-2 border-dashed ">
          <TextAreaFeedBack />
          <div className="px-4 pb-4 flex justify-end">
            <button
              type="button"
              className="px-4 py-2 border-2 border-black rounded-2xl font-bold text-[14px] bg-[#FFC629] hover:bg-yellow-400 transition-colors"
            >
              Enviar comentario
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
