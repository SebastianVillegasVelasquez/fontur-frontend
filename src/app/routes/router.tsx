import { createBrowserRouter, Navigate } from 'react-router'
import { ChatPage } from '@/features/conversational-chat/components/ChatPage.tsx'
import OpsLayout from '@/features/rag-ops/components/OpsLayout.tsx'
import IngestionPage from '@/features/rag-ops/pages/IngestionPage.tsx'
import JobPage from '@/features/rag-ops/pages/JobPage.tsx'
import SummaryPage from '@/features/rag-ops/pages/SummaryPage.tsx'
import UploadPage from '@/features/rag-ops/pages/UploadPage.tsx'

const basename = import.meta.env.VITE_BASE_PATH.replace(/\/$/, '')

export const router = createBrowserRouter(
  [
    { path: '/', element: <Navigate to="/chat" replace /> },
    {
      path: '/ops',
      element: <OpsLayout />,
      children: [
        { index: true, element: <SummaryPage /> },
        { path: 'ingestion', element: <IngestionPage /> },
        { path: 'ingestion/:jobId', element: <JobPage /> },
        { path: 'upload', element: <UploadPage /> },
      ],
    },
    { path: '/chat', element: <ChatPage /> },
    { path: '*', element: <p>Pagina 404 no encontrado</p> },
  ],
  { basename },
)
