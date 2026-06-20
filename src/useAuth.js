import { useState, useEffect } from 'react'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase.js'

function getStored() {
  try { return JSON.parse(localStorage.getItem('ib_session') || 'null') } catch { return null }
}

function saveSession(data) {
  localStorage.setItem('ib_session', JSON.stringify(data))
}

export function useAuth() {
  // Read synchronously — first render already has the correct user, no flash
  const [user, setUser] = useState(getStored)

  // loading = true only if we're in the middle of an OAuth callback
  // For normal loads (session in localStorage) it's false immediately
  const [loading, setLoading] = useState(
    () => typeof window !== 'undefined' && window.location.hash.includes('access_token')
  )

  useEffect(() => {
    const hash = window.location.hash

    // ── Google / OAuth callback ──────────────────────────────
    if (hash.includes('access_token')) {
      const params = new URLSearchParams(hash.replace('#', ''))
      const token   = params.get('access_token')
      const refresh = params.get('refresh_token')
      if (!token) { setLoading(false); return }

      fetch(`${SUPABASE_URL}/auth/v1/user`, {
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${token}` }
      })
        .then(r => r.json())
        .then(u => {
          const userData = {
            id:     u.id,
            email:  u.email,
            name:   u.user_metadata?.full_name || u.user_metadata?.name || u.email?.split('@')[0] || 'User',
            avatar: u.user_metadata?.avatar_url,
            token, refresh,
          }
          saveSession(userData)
          setUser(userData)
          window.history.replaceState({}, '', '/dashboard')
        })
        .finally(() => setLoading(false))
      return
    }

    // ── Normal page load ─────────────────────────────────────
    // loading is already false (set by useState), user already set from localStorage.
    // Silently refresh the access token in the background so long sessions stay alive.
    const session = getStored()
    if (!session?.refresh) return   // no refresh token — nothing to do

    fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: { 'apikey': SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: session.refresh }),
    })
      .then(r => r.json())
      .then(data => {
        if (data.access_token) {
          // Token refreshed — update stored session silently (user stays logged in)
          const updated = {
            ...session,
            token:   data.access_token,
            refresh: data.refresh_token || session.refresh,
          }
          saveSession(updated)
          setUser(updated)
        } else if (data.error === 'invalid_grant') {
          // Refresh token itself is expired — log the user out cleanly
          localStorage.removeItem('ib_session')
          setUser(null)
        }
        // Any other error (rate limit, network blip): keep the existing session as-is
      })
      .catch(() => {}) // Network error — keep current session
  }, [])

  function signOut() {
    localStorage.removeItem('ib_session')
    localStorage.removeItem('ib_token')   // clean up legacy keys
    localStorage.removeItem('ib_user')
    setUser(null)
    window.location.href = '/'
  }

  return { user, loading, signOut }
}
