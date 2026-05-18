import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SUPABASE_URL, SUPABASE_KEY } from '../supabase.js'

async function signUp(email, password) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: 'POST',
    headers: { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  return r.json()
}

async function signIn(email, password) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  return r.json()
}

function AuthLayout({ children, title, sub }) {
  return (
    <div style={{ minHeight: '100vh', background: '#080808', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(163,230,53,0.06) 0%, transparent 60%)', pointerEvents: 'none' }} />
      <div style={{ width: '100%', maxWidth: 440, position: 'relative' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', marginBottom: 40 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #a3e635, #4ade80)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 900, color: '#080808', fontFamily: 'Barlow Condensed, sans-serif' }}>I</div>
          <span style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 800, fontSize: 22 }}>insta<span style={{ color: '#5a5a66' }}>bot</span></span>
        </Link>
        <div style={{ background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 20, padding: '40px 36px' }}>
          <h2 style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 900, fontSize: 32, marginBottom: 8, textAlign: 'center', lineHeight: 1.05, overflow: 'visible', paddingBottom: 4 }}>{title}</h2>
          <p style={{ color: '#8a8a99', fontSize: 13, textAlign: 'center', marginBottom: 32 }}>{sub}</p>
          {children}
        </div>
      </div>
    </div>
  )
}

export function Login() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const navigate = useNavigate()

  async function handleLogin(e) {
    e.preventDefault()
    if (!email || !password) { setError('Fill in all fields'); return }
    setLoading(true); setError('')
    try {
      const data = await signIn(email, password)
      if (data.error || data.error_description) {
        setError(data.error_description || data.error || 'Login failed')
        return
      }
      if (data.access_token) {
        localStorage.setItem('ib_token', data.access_token)
        localStorage.setItem('ib_user', JSON.stringify({ email, id: data.user?.id }))
        navigate('/dashboard')
      }
    } catch (e) {
      setError('Connection failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Welcome back" sub="Sign in to check your credits and usage">
      <form onSubmit={handleLogin}>
        <label style={labelStyle}>Email</label>
        <input type="email" placeholder="you@example.com" value={email}
          onChange={e => setEmail(e.target.value)} style={inputStyle} />

        <label style={labelStyle}>Password</label>
        <input type="password" placeholder="••••••••" value={password}
          onChange={e => setPassword(e.target.value)} style={{ ...inputStyle, marginBottom: 8 }} />

        <div style={{ textAlign: 'right', marginBottom: 24 }}>
          <span style={{ color: '#5a5a66', fontSize: 12 }}>Forgot password? Contact support</span>
        </div>

        {error && <div style={{ color: '#f87171', fontSize: 12, marginBottom: 16, padding: '10px 14px', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: 8 }}>{error}</div>}

        <button type="submit" disabled={loading} style={btnStyle}>
          {loading
            ? <span style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid #080808', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
            : 'Sign in →'}
        </button>
      </form>
      <p style={{ textAlign: 'center', color: '#5a5a66', fontSize: 13, marginTop: 24 }}>
        Don't have an account? <Link to="/signup" style={{ color: '#a3e635' }}>Sign up</Link>
      </p>
    </AuthLayout>
  )
}

export function Signup() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm]   = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [success, setSuccess]   = useState(false)
  const navigate = useNavigate()

  async function handleSignup(e) {
    e.preventDefault()
    if (!email || !password) { setError('Fill in all fields'); return }
    if (password !== confirm) { setError('Passwords do not match'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true); setError('')
    try {
      const data = await signUp(email, password)
      if (data.error || data.error_description) {
        setError(data.error_description || data.error || 'Signup failed')
        return
      }
      setSuccess(true)
      setTimeout(() => navigate('/login'), 3000)
    } catch (e) {
      setError('Connection failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) return (
    <AuthLayout title="Check your email" sub="We sent a confirmation link to your inbox">
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>📬</div>
        <p style={{ color: '#8a8a99', fontSize: 14, lineHeight: 1.8 }}>
          Click the link in your email to activate your account.<br />Redirecting to login...
        </p>
      </div>
    </AuthLayout>
  )

  return (
    <AuthLayout title="Create account" sub="Sign up to track your credits and usage">
      <form onSubmit={handleSignup}>
        <label style={labelStyle}>Email</label>
        <input type="email" placeholder="you@example.com" value={email}
          onChange={e => setEmail(e.target.value)} style={inputStyle} />

        <label style={labelStyle}>Password</label>
        <input type="password" placeholder="Min 6 characters" value={password}
          onChange={e => setPassword(e.target.value)} style={inputStyle} />

        <label style={labelStyle}>Confirm Password</label>
        <input type="password" placeholder="Repeat password" value={confirm}
          onChange={e => setConfirm(e.target.value)} style={{ ...inputStyle, marginBottom: 24 }} />

        {error && <div style={{ color: '#f87171', fontSize: 12, marginBottom: 16, padding: '10px 14px', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: 8 }}>{error}</div>}

        <button type="submit" disabled={loading} style={btnStyle}>
          {loading
            ? <span style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid #080808', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
            : 'Create account →'}
        </button>
      </form>
      <p style={{ textAlign: 'center', color: '#5a5a66', fontSize: 13, marginTop: 24 }}>
        Already have an account? <Link to="/login" style={{ color: '#a3e635' }}>Sign in</Link>
      </p>
    </AuthLayout>
  )
}

const labelStyle = {
  display: 'block', color: '#8a8a99', fontSize: 12,
  letterSpacing: '0.06em', marginBottom: 8, fontWeight: 500
}
const inputStyle = {
  width: '100%', background: '#161618', border: '1px solid #2e2e35',
  borderRadius: 10, color: '#f2f2f2', padding: '13px 16px',
  fontSize: 14, marginBottom: 16, transition: 'border-color 0.2s',
  fontFamily: 'DM Mono, monospace'
}
const btnStyle = {
  width: '100%', background: '#a3e635', color: '#080808',
  padding: '14px', borderRadius: 10, cursor: 'pointer',
  fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 800,
  fontSize: 16, letterSpacing: '0.02em', transition: 'background 0.2s',
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
  border: 'none'
}