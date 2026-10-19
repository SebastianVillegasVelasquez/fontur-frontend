import { catalogQueryOptions } from '@/features/conversational-chat/lab/api/catalog.ts'
import { useQuery } from '@tanstack/react-query'
import type {
  CatalogAttributes,
  CatalogDOMVisualized,
} from '@/features/conversational-chat/lab/types/catalog-types.ts'

export const useCatalog = () =>
  useQuery({
    ...catalogQueryOptions,
    select: (catalog) => getDataToVisualize(catalog.data),
  })

/** Deduplicate Strategy/chunk_size/chunk_overlap from all items in the catalog to populate the selectors. */
const getDataToVisualize = (data: Array<CatalogAttributes>): CatalogDOMVisualized => {
  const strategySet = new Set<string>()
  const chunkSizeSet = new Set<number>()
  const chunkOverlapSet = new Set<number>()
  const strategyDescriptions: Record<string, string> = {}

  data.forEach((item) => {
    strategySet.add(item.strategy)
    chunkSizeSet.add(item.chunk_size)
    chunkOverlapSet.add(item.chunk_overlap)
    strategyDescriptions[item.strategy] = item.description
  })

  return {
    strategies: [...strategySet],
    strategyDescriptions,
    chunkSizes: [...chunkSizeSet],
    chunkOverlaps: [...chunkOverlapSet],
  }
}
