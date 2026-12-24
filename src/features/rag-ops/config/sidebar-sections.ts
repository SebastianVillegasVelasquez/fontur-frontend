import { ClipboardCheck, FileUp, FolderSync, LayoutDashboard } from 'lucide-react'
import type { NavSection } from '@/features/rag-ops/types/sidebar-nav-sections.ts'

const sidebarSections: Array<NavSection> = [
  {
    id: 'operacion',
    title: 'Operación',
    links: [
      { to: '/ops', label: 'Resumen', icon: LayoutDashboard, end: true },
      { to: '/ops/ingestion', label: 'Ingesta masiva', icon: FolderSync },
      { to: '/ops/upload', label: 'Carga individual', icon: FileUp },
    ],
  },
  {
    id: 'calidad',
    title: 'Calidad',
    links: [{ to: '/ops/evaluation', label: 'Evaluación', icon: ClipboardCheck }],
  },
]

export default sidebarSections
