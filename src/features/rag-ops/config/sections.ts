import type { NavSection } from '@/features/rag-ops/types/nav-sections.ts'

const sections: Array<NavSection> = [
  {
    id: 'operacion',
    title: 'Operación',
    links: [{ to: '/ops', label: 'Resumen', end: true }],
  },
  {
    id: 'calidad',
    title: 'Calidad',
    links: [{ to: '/ops/test', label: 'Prueba', end: false }],
  },
]

export default sections
