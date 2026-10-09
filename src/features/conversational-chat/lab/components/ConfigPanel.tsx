import type {ConfigPanelProps} from "@/features/conversational-chat/lab/types/lab-config.ts";
import {StrategyField} from "@/features/conversational-chat/lab/components/StrategyField.tsx";
import {ChunkingParameters} from "@/features/conversational-chat/lab/components/ChunkingParameters.tsx";

/**
 * Sidebar panel that exposes RAG configuration controls to the user.
 * Renders strategy selection and numeric chunking parameters as radio groups.
 */
export const ConfigPanel = ({config}: ConfigPanelProps) => {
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
                    <hr className="border-t-2 border-dashed border-[#E3C98A] mt-2 w-full"/>
                </div>

                <div>
                    <div className="ml-4 mt-4 mr-3">
                        <fieldset>
                            <legend className="font-bold text-[15px] mb-1.5">Estrategia del corte</legend>
                            <StrategyField name={"Chunking strategy"} strategies={config.strategy}
                                           strategy_description={{
                                               simple: 'Cortes de tamaño fijo',
                                               sentence: 'Cortes por oración',
                                               recursive: 'Cortes recursivos'
                                           }}/>
                        </fieldset>
                    </div>
                    <div className="ml-4 mt-4 mr-3">
                        <fieldset>
                            <legend className="font-bold text-[15px] mb-1.5">Tamaño del fragmento <span
                                className="font-normal italic">(tokens)</span></legend>
                            <ChunkingParameters values={config.chunk_size} name="chunk_size"/>
                        </fieldset>
                    </div>
                    <div className="ml-4 mt-4 mr-3">
                        <fieldset>
                            <legend className="font-bold text-[15px] mb-1.5">Tamaño de solapamiento<span
                                className="font-normal italic">(tokens)</span></legend>
                            <ChunkingParameters values={config.chunk_overlap} name="chunk_overlap"/>
                        </fieldset>
                    </div>
                    <div className="ml-4 mt-4 mr-3 mb-4">
                        <div className="border-2 rounded-2xl border-dashed border-[#E3C98A] p-3 text-[13px]">
                            <p>Activa: <span className="font-bold">{config.strategy[0]} · {config.chunk_size[0]} · {config.chunk_overlap[0]} </span>
                                Se aplica a tu próxima pregunta.
                            </p>
                        </div>
                    </div>
                </div>


            </aside>
        </>
    )
}
