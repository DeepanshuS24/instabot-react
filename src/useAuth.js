import { useState, useEffect } from 'react'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase.js'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const hash = window.location.hash
    if (hash && hash.includes('access_token')) {
      const params = new URLSearchParams(hash.replace('#', ''))
      const token = params.get('access_token')
      const refresh = params.get('refresh_token')
      if (token) {
        fetch(`${SUPABASE_URL}/auth/v1/user`, {
          headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${token}` }
        }).then(r => r.json()).then(u => {
          const userData = {
            id: u.id,
            email: u.email,
            name: u.user_metadata?.full_name || u.user_metadata?.name || u.email?.split('@')[0] || 'User',
            avatar: u.user_metadata?.avatar_url,
            token,
            refresh
          }
          localStorage.setItem('ib_session', JSON.stringify(userData))
          setUser(userData)
          window.history.replaceState({}, '', '/dashboard')
        }).finally(() => setLoading(false))
        return
      }
    }

    const saved = localStorage.getItem('ib_session')
    if (saved) {
      try { setUser(JSON.parse(saved)) } catch (_) {}
    }
    setLoading(false)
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