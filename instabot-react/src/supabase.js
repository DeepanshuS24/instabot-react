export const SUPABASE_URL = 'https://ymffvmliacufphfdesby.supabase.co'
export const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InltZmZ2bWxpYWN1ZnBoZmRlc2J5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTA4MzQ5MiwiZXhwIjoyMDk0NjU5NDkyfQ.lVCm3ySiKrhmuXKf54IdLXmvop1lak6XyzhdHGU2tpQ'
export const ADMIN_SECRET = 'instabot_admin_2026'

const headers = {
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'return=representation'
}

export async function sbGet(table, params = {}) {
  let url = `${SUPABASE_URL}/rest/v1/${table}?`
  url += Object.entries(params).map(([k,v]) => `${k}=${encodeURIComponent(v)}`).join('&')
  const r = await fetch(url, { headers })
  return r.json()
}

export async function sbPost(table, data) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST', headers, body: JSON.stringify(data)
  })
  return r.json()
}

export async function sbPatch(table, params, data) {
  let url = `${SUPABASE_URL}/rest/v1/${table}?`
  url += Object.entries(params).map(([k,v]) => `${k}=${encodeURIComponent(v)}`).join('&')
  const r = await fetch(url, { method: 'PATCH', headers, body: JSON.stringify(data) })
  return r.json()
}

export function generateKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  const seg = () => Array.from({length:4}, () => chars[Math.floor(Math.random()*chars.length)]).join('')
  return `IBK-${seg()}-${seg()}-${seg()}`
}

export function validateKeyFormat(key) {
  return /^IBK-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(key.trim().toUpperCase())
}
