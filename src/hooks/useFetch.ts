import { useEffect, useState } from 'react'
import { apiGet } from '../api/client'

interface FetchState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

/**
 * Hook generique de recuperation de donnees.
 *
 * Exemple : const { data, loading, error } = useFetch<User[]>('/users')
 */
export function useFetch<T>(endpoint: string): FetchState<T> {
  const [state, setState] = useState<FetchState<T>>({
    data: null,
    loading: true,
    error: null,
  })

  useEffect(() => {
    let cancelled = false
    setState({ data: null, loading: true, error: null })

    apiGet<T>(endpoint)
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null })
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const message = err instanceof Error ? err.message : 'Erreur inconnue'
        setState({ data: null, loading: false, error: message })
      })

    // Evite de mettre a jour l'etat si le composant est demonte entre-temps.
    return () => {
      cancelled = true
    }
  }, [endpoint])

  return state
}
