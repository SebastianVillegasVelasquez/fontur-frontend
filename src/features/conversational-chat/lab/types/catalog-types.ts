export interface CatalogAttributes {
  id: string
  strategy: string
  description: string
  chunk_size: number | null
  chunk_overlap: number | null
}

export interface CatalogStrategyType {
  strategyName: Array<string>
  strategyDescription: Record<string, string>
}

export interface CatalogDOMVisualized {
  strategies: CatalogStrategyType
  chunkSizes: Array<number>
  chunkOverlaps: Array<number>
}

export interface LabConfigOptions {
  strategyName: string
  chunkSize: number
  chunkOverlap: number
}
