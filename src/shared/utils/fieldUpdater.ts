import type { Dispatch, SetStateAction } from 'react'

/** A curried setter: pick the field, then pass the new value for it. */
export type FieldUpdater<T> = <K extends keyof T>(field: K) => (value: T[K]) => void

export function makeFieldUpdater<T>(setState: Dispatch<SetStateAction<T>>): FieldUpdater<T> {
  return (field) => (value) => {
    setState((prev) => ({ ...prev, [field]: value }))
  }
}
