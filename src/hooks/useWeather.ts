import { useEffect, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from 'lucide-react'

export interface Weather {
  temp: number
  tempMin: number
  tempMax: number
  humidity: number
  description: string
  icon: LucideIcon
  iconColor: string
  city: string
}

// Mappe un code WMO d'Open-Meteo vers icône + couleur + libellé FR.
function mapWeatherCode(code: number): {
  icon: LucideIcon
  iconColor: string
  description: string
} {
  if (code === 0)
    return { icon: Sun, iconColor: 'text-amber-400', description: 'Ensoleillé' }
  if (code >= 1 && code <= 2)
    return {
      icon: CloudSun,
      iconColor: 'text-amber-300',
      description: 'Partiellement nuageux',
    }
  if (code === 3)
    return { icon: Cloud, iconColor: 'text-slate-400', description: 'Nuageux' }
  if (code === 45 || code === 48)
    return {
      icon: CloudFog,
      iconColor: 'text-slate-400',
      description: 'Brouillard',
    }
  if (code >= 51 && code <= 57)
    return {
      icon: CloudDrizzle,
      iconColor: 'text-sky-400',
      description: 'Bruine',
    }
  if (code >= 61 && code <= 67)
    return { icon: CloudRain, iconColor: 'text-sky-500', description: 'Pluie' }
  if (code >= 71 && code <= 77)
    return {
      icon: CloudSnow,
      iconColor: 'text-sky-300',
      description: 'Neige',
    }
  if (code >= 80 && code <= 82)
    return {
      icon: CloudRain,
      iconColor: 'text-sky-500',
      description: 'Averses',
    }
  if (code === 85 || code === 86)
    return {
      icon: CloudSnow,
      iconColor: 'text-sky-300',
      description: 'Averses de neige',
    }
  if (code >= 95)
    return {
      icon: CloudLightning,
      iconColor: 'text-violet-500',
      description: 'Orage',
    }
  return { icon: Cloud, iconColor: 'text-slate-400', description: 'Nuageux' }
}

// Petit utilitaire de retry pour les erreurs réseau transitoires.
async function fetchWithRetry(
  url: string,
  retries = 2,
  delayMs = 400,
): Promise<Response> {
  let lastError: unknown
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url)
      return res
    } catch (e) {
      lastError = e
      console.warn(`[weather] Fetch échoué (tentative ${i + 1}/${retries})`, e)
      if (i < retries - 1) {
        await new Promise((r) => setTimeout(r, delayMs * (i + 1)))
      }
    }
  }
  throw lastError
}

// Fallback via wttr.in (utilisé si api.open-meteo.com est inaccessible).
async function loadWeatherFromWttr(
  latitude: number,
  longitude: number,
  cityHint?: string,
): Promise<Weather> {
  const url = `https://wttr.in/${latitude},${longitude}?format=j1`
  console.info('[weather] Fallback wttr.in GET', url)
  const res = await fetchWithRetry(url)
  if (!res.ok) throw new Error(`wttr.in a renvoyé ${res.status}`)
  const data = await res.json()
  const cur = data?.current_condition?.[0]
  const day = data?.weather?.[0]
  if (!cur || !day) throw new Error('Réponse wttr.in invalide')

  const desc = (cur.weatherDesc?.[0]?.value || '').toLowerCase()
  let meta = mapWeatherCode(0) // par défaut clear
  if (desc.includes('thunder')) meta = mapWeatherCode(95)
  else if (desc.includes('snow')) meta = mapWeatherCode(71)
  else if (desc.includes('drizzle')) meta = mapWeatherCode(51)
  else if (desc.includes('rain') || desc.includes('shower'))
    meta = mapWeatherCode(61)
  else if (desc.includes('fog') || desc.includes('mist'))
    meta = mapWeatherCode(45)
  else if (desc.includes('overcast') || desc.includes('cloudy'))
    meta = mapWeatherCode(3)
  else if (desc.includes('partly')) meta = mapWeatherCode(2)
  else if (desc.includes('clear') || desc.includes('sunny'))
    meta = mapWeatherCode(0)

  return {
    temp: parseInt(cur.temp_C, 10),
    tempMin: parseInt(day.mintempC, 10),
    tempMax: parseInt(day.maxtempC, 10),
    humidity: parseInt(cur.humidity, 10),
    description: cur.weatherDesc?.[0]?.value || meta.description,
    icon: meta.icon,
    iconColor: meta.iconColor,
    city: cityHint || data?.nearest_area?.[0]?.areaName?.[0]?.value || 'Position actuelle',
  }
}

// Charge la météo pour un couple lat/lon donné + un nom de ville déjà connu.
// Essaie Open-Meteo en premier, bascule sur wttr.in si DNS/fetch KO.
async function loadWeatherForCoords(
  latitude: number,
  longitude: number,
  cityHint?: string,
): Promise<Weather> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
  console.info('[weather] GET', url)

  let wRes: Response
  try {
    wRes = await fetchWithRetry(url)
  } catch (e) {
    console.warn('[weather] Open-Meteo inaccessible, bascule sur wttr.in', e)
    return loadWeatherFromWttr(latitude, longitude, cityHint)
  }
  if (!wRes.ok) {
    console.warn(
      `[weather] Open-Meteo HTTP ${wRes.status}, bascule sur wttr.in`,
    )
    return loadWeatherFromWttr(latitude, longitude, cityHint)
  }
  const wData = await wRes.json()

  if (!wData?.current || typeof wData.current.temperature_2m !== 'number') {
    console.warn(
      '[weather] Open-Meteo : current manquant, bascule sur wttr.in',
    )
    return loadWeatherFromWttr(latitude, longitude, cityHint)
  }
  if (!wData?.daily?.temperature_2m_max || !wData.daily.temperature_2m_min) {
    console.warn('[weather] Open-Meteo : daily manquant, bascule sur wttr.in')
    return loadWeatherFromWttr(latitude, longitude, cityHint)
  }

  // Reverse-geocoding seulement si on n'a pas de cityHint.
  let city = cityHint || 'Position actuelle'
  if (!cityHint) {
    try {
      const gRes = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=fr`,
      )
      if (gRes.ok) {
        const gData = await gRes.json()
        city =
          gData.city ||
          gData.locality ||
          gData.principalSubdivision ||
          'Position actuelle'
      }
    } catch (e) {
      console.warn('[weather] Reverse geocoding ignoré', e)
    }
  }

  const code = (wData.current.weather_code as number) ?? 0
  const meta = mapWeatherCode(code)

  return {
    temp: Math.round(wData.current.temperature_2m),
    tempMin: Math.round(wData.daily.temperature_2m_min[0]),
    tempMax: Math.round(wData.daily.temperature_2m_max[0]),
    humidity: Math.round(wData.current.relative_humidity_2m ?? 0),
    description: meta.description,
    icon: meta.icon,
    iconColor: meta.iconColor,
    city,
  }
}

// Cherche les coordonnées d'une ville via l'API de geocoding Open-Meteo.
async function searchCity(
  name: string,
): Promise<{ lat: number; lon: number; cityName: string } | null> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=fr&format=json`
  console.info('[weather] GET', url)
  const res = await fetchWithRetry(url)
  if (!res.ok) {
    throw new Error(`Geocoding Open-Meteo a renvoyé ${res.status}`)
  }
  const data = await res.json()
  if (!data?.results || data.results.length === 0) return null
  const r = data.results[0]
  if (typeof r.latitude !== 'number' || typeof r.longitude !== 'number') {
    throw new Error('Geocoding sans coordonnées valides')
  }
  return {
    lat: r.latitude,
    lon: r.longitude,
    cityName: r.name + (r.country_code === 'FR' ? '' : `, ${r.country}`),
  }
}

// Ville par défaut chargée au démarrage (modifie ici si besoin).
const DEFAULT_CITY = 'Saint-Nicolas-lez-Arras'

// Récupère la météo de la position de l'utilisateur (Open-Meteo + BigDataCloud).
export function useWeather(): {
  weather: Weather | null
  loading: boolean
  error: string | null
  retry: () => void
  setCity: (name: string) => Promise<void>
  useMyPosition: () => void
} {
  const [weather, setWeather] = useState<Weather | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<'default' | 'geo'>('default')
  const [trigger, setTrigger] = useState(0)

  // Au démarrage : on charge directement Saint-Nicolas-lez-Arras (pas de demande de géoloc).
  useEffect(() => {
    if (mode !== 'default') return
    let cancelled = false
    setLoading(true)
    setError(null)
    console.info(`[weather] Chargement de la ville par défaut : ${DEFAULT_CITY}`)
    searchCity(DEFAULT_CITY)
      .then(async (found) => {
        if (cancelled) return
        if (!found) {
          // Fallback : si Saint-Nicolas-lez-Arras n'est pas trouvé, on essaie "Arras"
          console.warn(`[weather] "${DEFAULT_CITY}" introuvable, fallback Arras`)
          const fallback = await searchCity('Arras')
          if (!fallback) {
            setError('Ville par défaut introuvable, change manuellement')
            setLoading(false)
            return
          }
          try {
            const w = await loadWeatherForCoords(
              fallback.lat,
              fallback.lon,
              fallback.cityName,
            )
            if (!cancelled) {
              setWeather(w)
              setLoading(false)
            }
          } catch (e) {
            console.error('[weather] Erreur météo fallback', e)
            if (!cancelled) {
              const msg = e instanceof Error ? e.message : 'Erreur inconnue'
              setError(`Erreur météo : ${msg}`)
              setLoading(false)
            }
          }
          return
        }
        try {
          const w = await loadWeatherForCoords(found.lat, found.lon, found.cityName)
          if (!cancelled) {
            setWeather(w)
            setLoading(false)
          }
        } catch (e) {
          console.error('[weather] Erreur météo défaut', e)
          if (!cancelled) {
            const msg = e instanceof Error ? e.message : 'Erreur inconnue'
            setError(`Erreur météo : ${msg}`)
            setLoading(false)
          }
        }
      })
      .catch((e) => {
        console.error('[weather] Erreur searchCity défaut', e)
        if (!cancelled) {
          const msg = e instanceof Error ? e.message : 'Erreur inconnue'
          setError(`Erreur recherche : ${msg}`)
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [mode, trigger])

  // En mode "geo", on demande explicitement la géolocalisation (au clic utilisateur).
  useEffect(() => {
    if (mode !== 'geo') return
    if (!navigator.geolocation) {
      setError('Géolocalisation non supportée par ce navigateur')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    let cancelled = false

    console.info('[weather] Demande de géolocalisation…')

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        console.info(`[weather] Position OK : ${latitude.toFixed(3)}, ${longitude.toFixed(3)}`)
        try {
          const w = await loadWeatherForCoords(latitude, longitude)
          if (!cancelled) {
            setWeather(w)
            setLoading(false)
          }
        } catch (e) {
          console.error('[weather] Erreur API météo', e)
          if (!cancelled) {
            setError('Erreur API météo')
            setLoading(false)
          }
        }
      },
      (err) => {
        console.warn('[weather] Géolocalisation refusée ou échouée :', err)
        if (!cancelled) {
          const msg =
            err.code === 1
              ? 'Géolocalisation refusée — autorise-la dans Safari → Réglages'
              : err.code === 2
                ? 'Position indisponible'
                : err.code === 3
                  ? 'Timeout géolocalisation'
                  : err.message || 'Erreur géolocalisation'
          setError(msg)
          setLoading(false)
        }
      },
      { timeout: 8000, maximumAge: 0 }, // pas de cache pour debugger
    )

    return () => {
      cancelled = true
    }
  }, [mode, trigger])

  const setCity = async (name: string) => {
    setLoading(true)
    setError(null)
    try {
      const found = await searchCity(name)
      if (!found) {
        setError(`Ville "${name}" introuvable`)
        setLoading(false)
        return
      }
      const w = await loadWeatherForCoords(found.lat, found.lon, found.cityName)
      setWeather(w)
      setLoading(false)
    } catch (e) {
      console.error('[weather] Erreur recherche ville', e)
      const msg = e instanceof Error ? e.message : 'Erreur inconnue'
      setError(`Erreur météo : ${msg}`)
      setLoading(false)
    }
  }

  return {
    weather,
    loading,
    error,
    retry: () => setTrigger((n) => n + 1),
    setCity,
    useMyPosition: () => setMode('geo'),
  }
}
