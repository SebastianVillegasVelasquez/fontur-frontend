export interface Catalog {
  data: Array<CatalogAttributes>
}

export interface CatalogAttributes {
  id: string
  strategy: string
  description: string
  chunk_size: number
  chunk_overlap: number
}

export interface CatalogDOMVisualized {
  strategies: Array<string>
  strategyDescriptions: Record<string, string>
  chunkSizes: Array<number>
  chunkOverlaps: Array<number>
}
