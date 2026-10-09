import type {JSX} from "react";
import type {StrategyFieldProps} from "@/features/conversational-chat/lab/types/lab-config.ts";

/**
 * Renders a vertical list of radio cards for selecting a chunking strategy.
 * Each card shows the strategy name and an optional description.
 * Styling is driven by the CSS `peer` / `group-has` pattern — no JS state needed.
 */
export const StrategyField = (props: StrategyFieldProps): JSX.Element => {
    const descriptions = props.strategy_description || {};

    return (
        <div className="flex flex-col gap-2">
            {props.strategies.map((v) => (
                <label key={v} className="cursor-pointer group">
                    <input
                        type="radio"
                        name={props.name}
                        value={v}
                        className="peer sr-only"
                    />
                    <div className="flex items-start gap-2 p-3 border-2 border-[#D4AF37] rounded-2xl
                                    peer-checked:bg-yellow-50
                                    peer-checked:border-black
                                    hover:bg-yellow-50
                                    transition-all">
                        {/* Circle indicator: filled via group-has because it is nested, not a direct sibling of the peer input */}
                        <div className="flex items-center justify-center w-4 h-4 mt-0.5 border-2 border-[#2A2119] rounded-full shrink-0 group-has-[:checked]:bg-[#FFC629]" />
                        <div className="flex flex-col">
                            <span className="font-bold capitalize text-[14px]">{v}</span>
                            <span className="text-[12px] text-gray-600">
                                {descriptions[v] || ''}
                            </span>
                        </div>
                    </div>
                </label>
            ))}
        </div>
    )
}
