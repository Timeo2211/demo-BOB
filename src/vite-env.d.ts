/// <reference types="vite/client" />

// Typage des variables d'environnement exposees au front (prefixe VITE_).
interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_API_TOKEN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
