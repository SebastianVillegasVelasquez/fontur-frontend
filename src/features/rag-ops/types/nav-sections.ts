export interface NavSection {
  id: string
  title: string
  links: Array<Link>
}

interface Link {
  to: string
  label: string
  end: boolean
}
