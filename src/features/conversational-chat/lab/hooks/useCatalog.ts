import { catalogQueryOptions } from '@/features/conversational-chat/lab/api/catalog-api.ts'
import { useQuery } from '@tanstack/react-query'
import type {
  CatalogAttributes,
  CatalogDOMVisualized,
} from '@/features/conversational-chat/lab/types/catalog-types.ts'

export const useCatalog = () =>
  useQuery({
    ...catalogQueryOptions,
    select: (catalog) => getDataToVisualize(catalog),
  })

/** Deduplicate Strategy/chunk_size/chunk_overlap from all items in the catalog to populate the selectors. */
const getDataToVisualize = (data: Array<CatalogAttributes>): CatalogDOMVisualized => {
  const strategySet = new Set<string>()
  const chunkSizeSet = new Set<number>()
  const chunkOverlapSet = new Set<number>()
  const strategyDescriptions: Record<string, string> = {}

  data.forEach((item) => {
    strategySet.add(item.strategy)
    if (item.chunk_size !== null) chunkSizeSet.add(item.chunk_size)
    if (item.chunk_overlap !== null) chunkOverlapSet.add(item.chunk_overlap)
    strategyDescriptions[item.strategy] = item.description
  })

  return {
    strategies: {
      strategyName: [...strategySet],
      strategyDescription: strategyDescriptions,
    },
    chunkSizes: [...chunkSizeSet],
    chunkOverlaps: [...chunkOverlapSet],
  }
}
