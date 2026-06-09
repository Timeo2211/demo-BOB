// Client HTTP centralisé.
//
// 3 modes de fonctionnement :
//   1. VITE_API_URL définie  → fetch HTTP vers l'API (vraie ou mock locale Express)
//   2. VITE_API_URL vide/absente → bascule sur le mock inline (src/lib/mockApi.ts)
//      → permet un déploiement 100% statique sans backend (Vercel, Netlify, etc.)
//
// Le token est lu dans VITE_API_TOKEN si l'API en a besoin.

import { mockApiGet } from '../lib/mockApi'

const BASE_URL = import.meta.env.VITE_API_URL
const API_TOKEN = import.meta.env.VITE_API_TOKEN
const USE_INLINE_MOCK = !BASE_URL || BASE_URL.trim() === ''

if (USE_INLINE_MOCK) {
  console.info(
    "[api] Mode statique : pas de VITE_API_URL, les données sont servies par le mock embarqué.",
  )
}

function buildHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (API_TOKEN) {
    headers['Authorization'] = `Bearer ${API_TOKEN}`
  }
  return headers
}

/** Effectue une requête GET et renvoie le JSON typé. */
export async function apiGet<T>(endpoint: string): Promise<T> {
  // Mode statique : on court-circuite fetch et on utilise le mock embarqué.
  if (USE_INLINE_MOCK) {
    return mockApiGet<T>(endpoint)
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'GET',
    headers: buildHeaders(),
  })

  if (!response.ok) {
    throw new Error(`Erreur ${response.status} sur ${endpoint}`)
  }

  return response.json() as Promise<T>
}
