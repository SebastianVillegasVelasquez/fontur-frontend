import { createBrowserRouter, Navigate } from 'react-router'
// import ConversationalChatView from "@/features/conversational-chat/components/ConversationalChatView.tsx";
import { ChatLab } from '@/features/lab/components/ChatLab.tsx'

const basename = import.meta.env.VITE_BASE_PATH.replace(/\/$/, '')

export const router = createBrowserRouter(
  [
    { path: '/', element: <Navigate to="/chat/lab" replace /> },
    // {path: '/chat', element: <ConversationalChatView/>}, line commented until testing is done
    { path: '/chat/lab', element: <ChatLab /> },
    { path: '*', element: <p>Pagina 404 no encontrado</p> },
  ],
  { basename },
)
