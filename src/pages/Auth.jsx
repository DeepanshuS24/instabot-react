import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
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

async function signInWithGoogle() {
  const redirectTo = encodeURIComponent(`${window.location.origin}/dashboard`)
  window.location.href = `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${redirectTo}`
}

function AuthLayout({ children, title, sub, plan }) {
  return (
    <div style={{ minHeight: '100vh', background: '#080808', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(163,230,53,0.05) 0%, transparent 55%)', pointerEvents: 'none' }} />
      <div style={{ width: '100%', maxWidth: 420, position: 'relative' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', marginBottom: 36 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: 'linear-gradient(135deg, #a3e635, #4ade80)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 800, color: '#080808', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>I</div>
          <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 20 }}>insta<span style={{ color: '#5a5a66' }}>bot</span></span>
        </Link>

        {plan && (
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <span style={{ background: 'rgba(163,230,53,0.1)', border: '1px solid rgba(163,230,53,0.25)', color: '#a3e635', fontSize: 12, fontWeight: 600, padding: '5px 14px', borderRadius: 100 }}>
              🎯 {plan.charAt(0).toUpperCase() + plan.slice(1)} plan selected
            </span>
          </div>
        )}

        <div style={{ background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 18, padding: '36px 32px' }}>
          <h2 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 26, marginBottom: 6, textAlign: 'center', lineHeight: 1.2 }}>{title}</h2>
          <p style={{ color: '#8a8a99', fontSize: 13, textAlign: 'center', marginBottom: 28, lineHeight: 1.6 }}>{sub}</p>
          {children}
        </div>
      </div>
    </div>
  )
}

function GoogleBtn({ label }) {
  return (
    <button type="button" onClick={signInWithGoogle} style={{
      width: '100%', background: '#fff', color: '#1a1a1a', padding: '12px', borderRadius: 10,
      cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 600,
      fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
      gap: 10, border: '1px solid #e5e5e5', transition: 'all 0.2s', marginBottom: 20
    }}
      onMouseEnter={e => e.currentTarget.style.background = '#f5f5f5'}
      onMouseLeave={e => e.currentTarget.style.background = '#fff'}
    >
      <svg width="18" height="18" viewBox="0 0 18 18">
        <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
        <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
        <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
        <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
      </svg>
      {label}
    </button>
  )
}

function Divider() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
      <div style={{ flex: 1, height: 1, background: '#1f1f24' }} />
      <span style={{ color: '#5a5a66', fontSize: 12 }}>or</span>
      <div style={{ flex: 1, height: 1, background: '#1f1f24' }} />
    </div>
  )
}

function ErrorBox({ msg }) {
  return (
    <div style={{ color: '#f87171', fontSize: 12, marginBottom: 16, padding: '10px 14px', background: 'rgba(248,113,113,0.07)', border: '1px solid rgba(248,113,113,0.18)', borderRadius: 8, lineHeight: 1.5 }}>{msg}</div>
  )
}

function Spinner() {
  return <span style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid rgba(8,8,8,0.3)', borderTopColor: '#080808', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
}

const labelStyle = { display: 'block', color: '#8a8a99', fontSize: 12, letterSpacing: '0.04em', marginBottom: 7, fontWeight: 500, fontFamily: 'Plus Jakarta Sans, sans-serif' }
const inputStyle = { width: '100%', background: '#161618', border: '1px solid #2e2e35', borderRadius: 10, color: '#f2f2f2', padding: '12px 14px', fontSize: 14, marginBottom: 16, transition: 'border-color 0.2s', fontFamily: 'DM Mono, monospace' }
const btnStyle = { width: '100%', background: '#a3e635', color: '#080808', padding: '13px', borderRadius: 10, cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 15, transition: 'background 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, border: 'none' }

export function Login() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const plan     = new URLSearchParams(location.search).get('plan')

  async function handleLogin(e) {
    e.preventDefault()
    if (!email || !password) { setError('Please fill in all fields'); return }
    setLoading(true); setError('')
    try {
      const data = await signIn(email, password)
      if (data.error || data.error_description) { setError(data.error_description || data.error || 'Login failed'); return }
      if (data.access_token) {
        localStorage.setItem('ib_token', data.access_token)
        localStorage.setItem('ib_user', JSON.stringify({ email, id: data.user?.id }))
        navigate('/dashboard')
      }
    } catch { setError('Connection failed. Try again.') }
    finally { setLoading(false) }
  }

  return (
    <AuthLayout title="Welcome back" sub="Sign in to your InstaBot account" plan={plan}>
      <GoogleBtn label="Continue with Google" />
      <Divider />
      <form onSubmit={handleLogin}>
        <label style={labelStyle}>Email address</label>
        <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} />
        <label style={labelStyle}>Password</label>
        <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} style={{ ...inputStyle, marginBottom: 6 }} />
        <div style={{ textAlign: 'right', marginBottom: 22 }}>
          <span style={{ color: '#5a5a66', fontSize: 12 }}>Forgot password?</span>
        </div>
        {error && <ErrorBox msg={error} />}
        <button type="submit" disabled={loading} style={btnStyle}>{loading ? <Spinner /> : 'Sign in →'}</button>
      </form>
      <p style={{ textAlign: 'center', color: '#5a5a66', fontSize: 13, marginTop: 22 }}>
        No account yet?{' '}
        <Link to={`/signup${plan ? `?plan=${plan}` : ''}`} style={{ color: '#a3e635', fontWeight: 600 }}>Create one</Link>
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
  const location = useLocation()
  const plan     = new URLSearchParams(location.search).get('plan')

  async function handleSignup(e) {
    e.preventDefault()
    if (!email || !password) { setError('Please fill in all fields'); return }
    if (password !== confirm)  { setError('Passwords do not match'); return }
    if (password.length < 6)   { setError('Password must be at least 6 characters'); return }
    setLoading(true); setError('')
    try {
      const data = await signUp(email, password)
      if (data.error || data.error_description) { setError(data.error_description || data.error || 'Signup failed'); return }
      setSuccess(true)
      setTimeout(() => navigate('/login'), 4000)
    } catch { setError('Connection failed. Try again.') }
    finally { setLoading(false) }
  }

  if (success) return (
    <AuthLayout title="Check your email 📬" sub="Almost there — one more step">
      <div style={{ textAlign: 'center', padding: '16px 0' }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>📬</div>
        <p style={{ color: '#8a8a99', fontSize: 14, lineHeight: 1.8 }}>
          We sent a confirmation link to<br />
          <strong style={{ color: '#f2f2f2' }}>{email}</strong><br /><br />
          Click the link to activate your account.<br />Redirecting to login...
        </p>
      </div>
    </AuthLayout>
  )

  return (
    <AuthLayout
      title={plan ? `Get ${plan.charAt(0).toUpperCase() + plan.slice(1)} plan` : 'Create account'}
      sub="Sign up to start automating your Instagram growth"
      plan={plan}
    >
      <GoogleBtn label="Sign up with Google" />
      <Divider />
      <form onSubmit={handleSignup}>
        <label style={labelStyle}>Email address</label>
        <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} />
        <label style={labelStyle}>Password</label>
        <input type="password" placeholder="Min 6 characters" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} />
        <label style={labelStyle}>Confirm password</label>
        <input type="password" placeholder="Repeat your password" value={confirm} onChange={e => setConfirm(e.target.value)} style={{ ...inputStyle, marginBottom: 22 }} />
        {error && <ErrorBox msg={error} />}
        <button type="submit" disabled={loading} style={btnStyle}>
          {loading ? <Spinner /> : plan ? `Continue to ${plan} →` : 'Create account →'}
        </button>
      </form>
      <p style={{ textAlign: 'center', color: '#5a5a66', fontSize: 13, marginTop: 22 }}>
        Already have an account?{' '}
        <Link to={`/login${plan ? `?plan=${plan}` : ''}`} style={{ color: '#a3e635', fontWeight: 600 }}>Sign in</Link>
      </p>
      <p style={{ textAlign: 'center', color: '#2e2e35', fontSize: 11, marginTop: 16 }}>By signing up you agree to our Terms of Service</p>
    </AuthLayout>
  )
}