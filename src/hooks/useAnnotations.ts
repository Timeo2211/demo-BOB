import { useCallback, useSyncExternalStore } from 'react'

export type Rating = 'excellent' | 'bon' | 'moyen' | 'insuffisant' | 'preoccupant'

export interface Annotation {
  rating: Rating
  observation?: string
  updatedAt: string // ISO date
}

const STORAGE_KEY = 'dashboard-annotations'
const STORAGE_FINAL_KEY = 'dashboard-final-observation'

// ---------- Store global (useSyncExternalStore) ----------
const listeners = new Set<() => void>()
let state: Record<string, Annotation> = load()
let finalObs: string = loadFinal()

function load(): Record<string, Annotation> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
  } catch {
    return {}
  }
}
function loadFinal(): string {
  try {
    return localStorage.getItem(STORAGE_FINAL_KEY) || ''
  } catch {
    return ''
  }
}
function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    localStorage.setItem(STORAGE_FINAL_KEY, finalObs)
  } catch {
    /* localStorage indispo */
  }
  listeners.forEach((l) => l())
}

// Snapshot stable pour useSyncExternalStore
let snapshotRef: Record<string, Annotation> = state
function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}
function getSnapshot() {
  return snapshotRef
}
function refreshSnapshot() {
  snapshotRef = { ...state }
}

export function useAnnotations() {
  const annotations = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const setAnnotation = useCallback((key: string, ann: Annotation | null) => {
    if (ann === null) {
      delete state[key]
    } else {
      state[key] = ann
    }
    refreshSnapshot()
    persist()
  }, [])

  const clearAll = useCallback(() => {
    state = {}
    finalObs = ''
    refreshSnapshot()
    persist()
  }, [])

  const setFinalObservation = useCallback((val: string) => {
    finalObs = val
    persist()
  }, [])

  const getFinalObservation = useCallback(() => finalObs, [])

  return {
    annotations,
    setAnnotation,
    clearAll,
    setFinalObservation,
    getFinalObservation,
  }
}

// ---------- Config visuelle des ratings ----------
export const RATING_CONFIG: Record<
  Rating,
  { label: string; emoji: string; bg: string; text: string; ring: string; dot: string }
> = {
  excellent: {
    label: 'Excellent',
    emoji: '⭐',
    bg: 'bg-amber-100',
    text: 'text-amber-700',
    ring: 'ring-amber-400',
    dot: 'bg-amber-400',
  },
  bon: {
    label: 'Bon',
    emoji: '🟢',
    bg: 'bg-emerald-100',
    text: 'text-emerald-700',
    ring: 'ring-emerald-400',
    dot: 'bg-emerald-500',
  },
  moyen: {
    label: 'Moyen',
    emoji: '🟠',
    bg: 'bg-orange-100',
    text: 'text-orange-700',
    ring: 'ring-orange-400',
    dot: 'bg-orange-500',
  },
  insuffisant: {
    label: 'Insuffisant',
    emoji: '🔴',
    bg: 'bg-rose-100',
    text: 'text-rose-700',
    ring: 'ring-rose-400',
    dot: 'bg-rose-500',
  },
  preoccupant: {
    label: 'Préoccupant',
    emoji: '⚠️',
    bg: 'bg-red-100',
    text: 'text-red-800',
    ring: 'ring-red-500',
    dot: 'bg-red-600',
  },
}

export const RATING_ORDER: Rating[] = [
  'excellent',
  'bon',
  'moyen',
  'insuffisant',
  'preoccupant',
]
