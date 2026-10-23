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
}

export interface LabConfigOptions {
  strategy_name: string
  chunk_size: number | null
  chunk_overlap: number | null
}

export interface LabConfigRequest extends LabConfigOptions {
  query: string
}
