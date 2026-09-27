import type {SuggestionButtonProps} from "@/shared/types/chat.ts";
import type {JSX} from "react";

export const SuggestionButton = ({content}: SuggestionButtonProps): JSX.Element => {

    const makeSuggestion = (): void => {
        console.log("Making suggestion")
    }

    return (
        <button
            className={"bg-[#FFFDF7] p-2 mr-2 border-2 border-black rounded-3xl hover:cursor-pointer hover:bg-[#FFC629]"}

            onClick={() => makeSuggestion()}
        >
            {content}
        </button>
    )
}

