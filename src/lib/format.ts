// Utilitaires de formatage FR.

export const formatEUR = (n: number): string =>
  `${n.toLocaleString('fr-FR')} €`

export const formatPct = (n: number): string => `${n}%`

export const formatNumber = (n: number): string => n.toLocaleString('fr-FR')

export const capitalize = (s: string): string =>
  s.charAt(0).toUpperCase() + s.slice(1)
