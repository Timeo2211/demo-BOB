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

// Charge la météo pour un couple lat/lon donné + un nom de ville déjà connu.
async function loadWeatherForCoords(
  latitude: number,
  longitude: number,
  cityHint?: string,
): Promise<Weather> {
  const wRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`,
  )
  const wData = await wRes.json()

  let city = cityHint || 'Position actuelle'
  if (!cityHint) {
    try {
      const gRes = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=fr`,
      )
      const gData = await gRes.json()
      city =
        gData.city ||
        gData.locality ||
        gData.principalSubdivision ||
        'Position actuelle'
    } catch {
      // ignore
    }
  }

  const code = wData.current.weather_code as number
  const meta = mapWeatherCode(code)

  return {
    temp: Math.round(wData.current.temperature_2m),
    tempMin: Math.round(wData.daily.temperature_2m_min[0]),
    tempMax: Math.round(wData.daily.temperature_2m_max[0]),
    humidity: Math.round(wData.current.relative_humidity_2m),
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
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=fr&format=json`,
  )
  const data = await res.json()
  if (!data.results || data.results.length === 0) return null
  const r = data.results[0]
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
          setError(`Ville par défaut "${DEFAULT_CITY}" introuvable`)
          setLoading(false)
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
            setError('Erreur API météo')
            setLoading(false)
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Erreur recherche ville')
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
      setError('Erreur recherche météo')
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
