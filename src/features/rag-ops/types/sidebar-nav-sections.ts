export interface NavSection {
  id: string
  title: string
  links: Array<NavItem>
}

export interface NavItem {
  to: string
  label: string
  end?: boolean
}
