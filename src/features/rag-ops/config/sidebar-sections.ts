import { LayoutDashboard } from 'lucide-react'
import type { NavSection } from '@/features/rag-ops/types/sidebar-nav-sections.ts'

const sidebarSections: Array<NavSection> = [
  {
    id: 'operacion',
    title: 'Operación',
    links: [{ to: '/ops', label: 'Resumen', icon: LayoutDashboard, end: true }],
  },
]

export default sidebarSections
