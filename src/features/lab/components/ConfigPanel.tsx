import type {
  CatalogAttributes,
  CatalogDOMVisualized,
  LabConfigOptions,
} from '@/features/lab/types/catalog-types.ts'
import type { FeedbackRequest } from '@/features/lab/types/feedback-types.ts'
import { sendFeedback } from '@/features/lab/api/feedback-api.ts'
import { StrategyField } from '@/features/lab/components/StrategyField.tsx'
import { ChunkingParameters } from '@/features/lab/components/ChunkingParameters.tsx'
import { TextAreaFeedBack } from '@/features/lab/components/TextAreaFeedback.tsx'
import { getOptionsForStrategy } from '@/features/lab/utils/catalogOptions.ts'
import type { FieldUpdater } from '@/shared/utils/fieldUpdater.ts'
import { makeFieldUpdater } from '@/shared/utils/fieldUpdater.ts'
import { useEffect, useMemo, useState } from 'react'

/**
 * Sidebar panel that exposes RAG configuration controls to the user.
 * Renders strategy selection and numeric chunking parameters as radio groups.
 *
 * Changing the strategy re-filters the chunk_size/chunk_overlap options to only the
 * combinations the catalog actually offers for that strategy, and defaults both to
 * the first option of the filtered list.
 */
export const ConfigPanel = ({
  catalog,
  rawCatalog,
  callback,
}: {
  catalog: CatalogDOMVisualized
  rawCatalog: Array<CatalogAttributes>
  callback: FieldUpdater<LabConfigOptions>
}) => {
  const [labConfig, setLabConfig] = useState<LabConfigOptions>({
    strategy_name: 'sentence',
    chunk_size: 1024,
    chunk_overlap: 200,
  })

  const [feedback, setFeedback] = useState<Partial<FeedbackRequest>>({})
  const [userMustCheckOption, setUserMustCheckOption] = useState(false)
  const [isSendingFeedback, setIsSendingFeedback] = useState(false)
  const [feedbackStatus, setFeedbackStatus] = useState<string | null>(null)
  const [isStatusFading, setIsStatusFading] = useState(false)

  useEffect(() => {
    if (feedbackStatus === null) return
    const fadeTimer = setTimeout(() => setIsStatusFading(true), 2000)
    const clearTimer = setTimeout(() => setFeedbackStatus(null), 2500)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(clearTimer)
    }
  }, [feedbackStatus])

  const updateLabConfig = makeFieldUpdater(setLabConfig)

  const chunkSizeOptions = useMemo(
    () => getOptionsForStrategy(rawCatalog, labConfig.strategy_name, 'chunk_size'),
    [rawCatalog, labConfig.strategy_name],
  )
  const chunkOverlapOptions = useMemo(
    () => getOptionsForStrategy(rawCatalog, labConfig.strategy_name, 'chunk_overlap'),
    [rawCatalog, labConfig.strategy_name],
  )

  function handleFieldChange<K extends keyof LabConfigOptions>(field: K) {
    return (value: LabConfigOptions[K]) => {
      callback(field)(value)
      updateLabConfig(field)(value)
    }
  }

  function handleStrategyChange(strategyName: string) {
    const nextChunkSize = getOptionsForStrategy(rawCatalog, strategyName, 'chunk_size')[0] ?? null
    const nextChunkOverlap =
      getOptionsForStrategy(rawCatalog, strategyName, 'chunk_overlap')[0] ?? null

    setLabConfig({
      strategy_name: strategyName,
      chunk_size: nextChunkSize,
      chunk_overlap: nextChunkOverlap,
    })

    callback('strategy_name')(strategyName)
    callback('chunk_size')(nextChunkSize)
    callback('chunk_overlap')(nextChunkOverlap)
  }

  function handleFeedbackChange(next: Partial<FeedbackRequest>) {
    setFeedback(next)
    if (next.isUseful !== undefined) setUserMustCheckOption(false)
  }

  function showFeedbackStatus(message: string) {
    setIsStatusFading(false)
    setFeedbackStatus(message)
  }

  async function handleSubmitFeedback() {
    if (feedback.isUseful === undefined) {
      setUserMustCheckOption(true)
      return
    }

    const selected = rawCatalog.find(
      (item) =>
        item.strategy === labConfig.strategy_name &&
        item.chunk_size === labConfig.chunk_size &&
        item.chunk_overlap === labConfig.chunk_overlap,
    )
    if (!selected) {
      showFeedbackStatus('No se encontró la configuración activa en el catálogo.')
      return
    }

    setIsSendingFeedback(true)
    setFeedbackStatus(null)
    try {
      await sendFeedback({
        id: selected.id,
        isUseful: feedback.isUseful,
        feedbackText: feedback.feedbackText?.trim() || undefined,
      })
      setFeedback({})
      showFeedbackStatus('¡Gracias por tu comentario!')
    } catch (e) {
      console.error(e)
      showFeedbackStatus('No se pudo enviar el comentario. Intenta de nuevo.')
    } finally {
      setIsSendingFeedback(false)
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
                callback={handleStrategyChange}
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
                chunkingParameters={chunkSizeOptions}
                value={labConfig.chunk_size}
                callback={handleFieldChange('chunk_size')}
              />
            </fieldset>
          </div>
          <div className="ml-4 mt-4 mr-3">
            <fieldset>
              <legend className="font-bold text-[15px] mb-1.5">
                Tamaño de solapamiento<span className="font-normal italic">(tokens)</span>
              </legend>
              <ChunkingParameters
                chunkingParameters={chunkOverlapOptions}
                inputName="chunk_overlap"
                value={labConfig.chunk_overlap}
                callback={handleFieldChange('chunk_overlap')}
              />
            </fieldset>
          </div>
          <div className="ml-4 mt-4 mr-3 mb-4 text-center">
            <div className="border-2 rounded-2xl border-dashed border-[#E3C98A] p-3 text-[13px]">
              <p>
                Activa:
                <span className="font-bold text-sm">
                  {labConfig?.strategy_name} · {labConfig?.chunk_size ?? 'No disponible'} ·{' '}
                  {labConfig?.chunk_overlap ?? 'No disponible'}
                </span>
                <span className="block">
                  <b>Se aplica a tu próxima pregunta.</b>
                </span>
              </p>
            </div>
          </div>
        </div>
        <div className="w-full bg-[#FFE3A3] border-t-2 border-dashed ">
          <TextAreaFeedBack
            value={feedback}
            onChange={handleFeedbackChange}
            userMustCheckOption={userMustCheckOption}
          />
          <div className="px-4 pb-4 flex items-center justify-between gap-2">
            <p
              role="status"
              className={`text-[12px] text-gray-700 transition-opacity duration-500 ${isStatusFading ? 'opacity-0' : 'opacity-100'}`}
            >
              {feedbackStatus}
            </p>
            <button
              onClick={() => handleSubmitFeedback()}
              disabled={isSendingFeedback}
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
