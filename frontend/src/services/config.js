// Base URL API backend dibaca dari environment variable Vite saat build.
// Lokal: http://localhost:3000 | Production (Vercel): URL backend Vercel.
export const API_ORIGIN = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/+$/, '');
