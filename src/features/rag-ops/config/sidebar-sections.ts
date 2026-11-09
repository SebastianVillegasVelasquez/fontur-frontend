import type { NavSection } from '@/features/rag-ops/types/sidebar-nav-sections.ts'

const sidebarSections: Array<NavSection> = [
  {
    id: 'operacion',
    title: 'Operación',
    links: [{ to: '/ops', label: 'Resumen', end: true }],
  },
  {
    id: 'calidad',
    title: 'Calidad',
    links: [{ to: 'test', label: 'Prueba' }],
  },
]

export default sidebarSections
