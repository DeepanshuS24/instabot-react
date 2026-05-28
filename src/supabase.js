// Public project URL — safe to expose
export const SUPABASE_URL = 'https://ymffvmliacufphfdesby.supabase.co'

// Anon/public key — designed by Supabase to be safe in frontend code.
// Get it from: Supabase Dashboard → Project Settings → API → "anon public"
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

// ── Utility helpers (no DB access — pure functions) ─────────────────────────

export function generateKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  return `IBK-${seg()}-${seg()}-${seg()}`
}

export function validateKeyFormat(key) {
  return /^IBK-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(key.trim().toUpperCase())
}
