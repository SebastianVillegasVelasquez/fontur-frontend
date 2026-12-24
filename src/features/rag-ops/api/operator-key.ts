import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'rag-ops.operator-key'
const listeners = new Set<() => void>()

/** The key lives in this tab only: closing it signs the operator out. */
export const getOperatorKey = () => sessionStorage.getItem(STORAGE_KEY)

export function setOperatorKey(key: string | null) {
  if (key === null) sessionStorage.removeItem(STORAGE_KEY)
  else sessionStorage.setItem(STORAGE_KEY, key)
  listeners.forEach((notify) => notify())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useOperatorKey = () => useSyncExternalStore(subscribe, getOperatorKey)
