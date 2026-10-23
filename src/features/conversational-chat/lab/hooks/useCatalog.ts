import { catalogQueryOptions } from '@/features/conversational-chat/lab/api/catalog-api.ts'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import type {
  CatalogAttributes,
  CatalogDOMVisualized,
} from '@/features/conversational-chat/lab/types/catalog-types.ts'

export const useCatalog = () => {
  const query = useQuery(catalogQueryOptions)

  const catalog = useMemo(
    () => (query.data ? getDataToVisualize(query.data) : undefined),
    [query.data],
  )

  return { ...query, catalog, rawCatalog: query.data }
}

/** Deduplicate the strategy names from all items in the catalog to populate the strategy selector. */
const getDataToVisualize = (data: Array<CatalogAttributes>): CatalogDOMVisualized => {
  const strategySet = new Set<string>()
  const strategyDescriptions: Record<string, string> = {}

  data.forEach((item) => {
    strategySet.add(item.strategy)
    strategyDescriptions[item.strategy] = item.description
  })

  return {
    strategies: {
      strategyName: [...strategySet],
      strategyDescription: strategyDescriptions,
    },
  }
}
