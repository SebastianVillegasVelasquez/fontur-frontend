import type {SuggestionButtonProps} from "@/shared/types/chat.ts";
import type {JSX} from "react";

export const SuggestionButton = ({content}: SuggestionButtonProps): JSX.Element => {

    const makeSuggestion = (): void => {
        console.log("Making suggestion")
    }

    return (
        <button
            className={"bg-[#FFFDF7] py-1 px-1.5 mr-2 border border-[#2A2119] rounded-3xl hover:cursor-pointer hover:bg-[#FFC629] text-sm"}

            onClick={() => makeSuggestion()}
        >
            {content}
        </button>
    )
}

