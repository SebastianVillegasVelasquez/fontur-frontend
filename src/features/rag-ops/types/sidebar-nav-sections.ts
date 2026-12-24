import type { LucideIcon } from 'lucide-react'

export interface NavSection {
  id: string
  title: string
  links: Array<NavItem>
}

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}
