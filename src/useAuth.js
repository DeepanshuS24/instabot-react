import { useState, useEffect } from 'react'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase.js'

export function useAuth() {
  // Read localStorage synchronously so the very first render already knows
  // auth state — prevents "logged out" flash when opening a new tab
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ib_session')
      if (saved) return JSON.parse(saved)
    } catch (_) {}
    return null
  })

  // loading = true only when we still need to complete an OAuth callback
  const hasOAuthHash = typeof window !== 'undefined' && window.location.hash.includes('access_token')
  const [loading, setLoading] = useState(hasOAuthHash)

  useEffect(() => {
    // Only needed for the Google OAuth redirect (access_token in URL hash)
    if (!hasOAuthHash) return
    const params = new URLSearchParams(window.location.hash.replace('#', ''))
    const token  = params.get('access_token')
    const refresh = params.get('refresh_token')
    if (!token) { setLoading(false); return }

    fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${token}` }
    }).then(r => r.json()).then(u => {
      const userData = {
        id:     u.id,
        email:  u.email,
        name:   u.user_metadata?.full_name || u.user_metadata?.name || u.email?.split('@')[0] || 'User',
        avatar: u.user_metadata?.avatar_url,
        token,
        refresh
      }
      localStorage.setItem('ib_session', JSON.stringify(userData))
      setUser(userData)
      window.history.replaceState({}, '', '/dashboard')
    }).finally(() => setLoading(false))
  }, [])

  function signOut() {
    localStorage.removeItem('ib_session')
    localStorage.removeItem('ib_token')   // clean up old keys
    localStorage.removeItem('ib_user')
    setUser(null)
    window.location.href = '/'
  }

  return { user, loading, signOut }
}