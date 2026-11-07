import { createBrowserRouter, Navigate } from 'react-router'
import { ChatPage } from '@/features/conversational-chat/components/ChatPage.tsx'

const basename = import.meta.env.VITE_BASE_PATH.replace(/\/$/, '')

export const router = createBrowserRouter(
  [
    { path: '/', element: <Navigate to="/chat" replace /> },
    { path: '/chat', element: <ChatPage /> },
    { path: '*', element: <p>Pagina 404 no encontrado</p> },
  ],
  { basename },
)
