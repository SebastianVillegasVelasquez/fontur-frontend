import type { CatalogAttributes } from '@/features/conversational-chat/lab/types/catalog-types.ts'

/** Unique chunk_size/chunk_overlap values offered by the catalog for a given strategy. */
export function getOptionsForStrategy(
  rawCatalog: Array<CatalogAttributes>,
  strategyName: string,
  field: 'chunk_size' | 'chunk_overlap',
): Array<number> {
  const values = rawCatalog
    .filter((item) => item.strategy === strategyName)
    .map((item) => item[field])
    .filter((value): value is number => value !== null)

  return [...new Set(values)]
}
