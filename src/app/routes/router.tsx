import {createBrowserRouter, Navigate} from "react-router";
import ConversationalChatView from "@/features/conversational-chat/components/ConversationalChatView.tsx";
import {ChatLab} from "@/features/conversational-chat/lab/components/ChatLab.tsx";

export const router = createBrowserRouter([
    {path: '/', element: <Navigate to="/chat" replace/>},
    {path: '/chat', element: <ConversationalChatView/>},
    {path: '/chat/lab', element: <ChatLab/>},
    {path: '*', element: <p>Pagina 404 no encontrado</p>}
])