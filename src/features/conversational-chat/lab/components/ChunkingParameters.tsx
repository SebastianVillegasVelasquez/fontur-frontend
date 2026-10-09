import type {JSX} from "react";
import type {ChunkingParamProps} from "@/features/conversational-chat/lab/types/lab-config.ts";

/**
 * Renders a horizontal row of radio pill buttons for selecting a numeric parameter.
 * Used for both chunk size and chunk overlap configuration.
 * Styling is driven by the CSS `peer` pattern — no JS state needed.
 */
export const ChunkingParameters = (props: ChunkingParamProps): JSX.Element => {

    return (
        <div className="flex gap-2 w-full">
            {props.values.map((v) => (
                <label key={v} className="cursor-pointer flex-1">
                    <input
                        type="radio"
                        name={props.name}
                        value={v}
                        className="peer sr-only"
                    />
                    <div className="w-full py-2 border-2 border-[#D4AF37] rounded-2xl
                                    font-semibold text-[14px]
                                    peer-checked:bg-[#FFC629]
                                    peer-checked:border-[3px] peer-checked:border-black
                                    peer-checked:font-bold
                                    hover:bg-yellow-50
                                    transition-all text-center select-none">
                        {v}
                    </div>
                </label>
            ))}
        </div>
    )
}
