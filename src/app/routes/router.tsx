import { createBrowserRouter, Navigate } from 'react-router'
import { ChatPage } from '@/features/conversational-chat/components/ChatPage.tsx'
import OpsLayout from '@/features/rag-ops/components/OpsLayout.tsx'
import SummaryPage from '@/features/rag-ops/components/SummaryPage.tsx'
import TestComponent from '@/features/rag-ops/components/TestComponent.tsx'

const basename = import.meta.env.VITE_BASE_PATH.replace(/\/$/, '')

export const router = createBrowserRouter(
  [
    { path: '/', element: <Navigate to="/chat" replace /> },
    {
      path: '/ops',
      element: <OpsLayout />,
      children: [
        { index: true, element: <SummaryPage /> },
        { path: 'test', element: <TestComponent /> },
      ],
    },
    { path: '/chat', element: <ChatPage /> },
    { path: '*', element: <p>Pagina 404 no encontrado</p> },
  ],
  { basename },
)
