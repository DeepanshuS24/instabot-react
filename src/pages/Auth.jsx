import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../supabase.js'

async function signUp(email, password) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: 'POST',
    headers: { 'apikey': SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  return r.json()
}

async function signIn(email, password) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { 'apikey': SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  return r.json()
}

async function signInWithGoogle() {
  const redirectTo = encodeURIComponent(`${window.location.origin}/dashboard`)
  window.location.href = `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${redirectTo}`
}

async function sendPasswordReset(email) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/recover`, {
    method: 'POST',
    headers: { 'apikey': SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, redirectTo: `${window.location.origin}/login` })
  })
  return r.ok ? {} : r.json()
}

function AuthLayout({ children, title, sub, plan }) {
  return (
    <div style={{ minHeight: '100vh', background: '#080808', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', position: 'relative' }}>
      {/* Background glow */}
      <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(163,230,53,0.06) 0%, transparent 55%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', marginBottom: 40, textDecoration: 'none' }}
          onClick={e => { e.preventDefault(); window.location.href = '/' }}>
          <img src="/logo.png" alt="Komently" style={{ width: 32, height: 32, borderRadius: 9, objectFit: 'cover' }} />
          <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 20, letterSpacing: '-0.01em' }}>Komently</span>
        </Link>

        {plan && (
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <span style={{ background: 'rgba(163,230,53,0.08)', border: '1px solid rgba(163,230,53,0.18)', color: '#a3e635', fontSize: 12, fontWeight: 700, padding: '5px 16px', borderRadius: 100, fontFamily: 'Space Grotesk, sans-serif' }}>
              🎯 {plan.charAt(0).toUpperCase() + plan.slice(1)} plan selected
            </span>
          </div>
        )}

        {/* Card */}
        <div style={{
          background: '#0d0d0f', border: '1px solid #1a1a1e',
          borderRadius: 20, padding: '40px 36px',
          boxShadow: '0 32px 80px rgba(0,0,0,0.5)'
        }}>
          <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 26, marginBottom: 6, textAlign: 'center', lineHeight: 1.2, letterSpacing: '-0.02em' }}>{title}</h2>
          <p style={{ color: '#5a5a66', fontSize: 13, textAlign: 'center', marginBottom: 32, lineHeight: 1.7 }}>{sub}</p>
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
      cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600,
      fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
      gap: 10, border: '1px solid #e5e5e5', transition: 'all 0.2s', marginBottom: 20
    }}
      onMouseEnter={e => { e.currentTarget.style.background = '#f5f5f5'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.12)' }}
      onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.boxShadow = 'none' }}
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
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
      <div style={{ flex: 1, height: 1, background: '#1a1a1e' }} />
      <span style={{ color: '#3a3a44', fontSize: 11, fontFamily: 'Inter, sans-serif', letterSpacing: '0.05em' }}>or</span>
      <div style={{ flex: 1, height: 1, background: '#1a1a1e' }} />
    </div>
  )
}

function ErrorBox({ msg }) {
  return (
    <div style={{ color: '#f87171', fontSize: 12, marginBottom: 18, padding: '11px 16px', background: 'rgba(248,113,113,0.06)', border: '1px solid rgba(248,113,113,0.15)', borderRadius: 10, lineHeight: 1.6 }}>{msg}</div>
  )
}

function Spinner() {
  return <span style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid rgba(8,8,8,0.25)', borderTopColor: '#080808', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
}

const labelStyle = {
  display: 'block', color: '#5a5a66', fontSize: 12, letterSpacing: '0.04em',
  marginBottom: 8, fontWeight: 600, fontFamily: 'Space Grotesk, sans-serif'
}

const inputStyle = {
  width: '100%', background: '#111116', border: '1px solid #2a2a2e', borderRadius: 10,
  color: '#f2f2f2', padding: '13px 16px', fontSize: 14, marginBottom: 18,
  transition: 'border-color 0.2s', fontFamily: 'Inter, sans-serif', outline: 'none'
}

const btnStyle = {
  width: '100%', background: '#a3e635', color: '#080808', padding: '14px',
  borderRadius: 10, cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif',
  fontWeight: 700, fontSize: 15, transition: 'all 0.2s',
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, border: 'none'
}

function InputField({ type, placeholder, value, onChange, style = {} }) {
  const [focused, setFocused] = useState(false)
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{ ...inputStyle, ...style, borderColor: focused ? 'rgba(163,230,53,0.3)' : '#2a2a2e' }}
    />
  )
}

export function Login() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [resetMode, setResetMode]   = useState(false)
  const [resetSent, setResetSent]   = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const plan     = new URLSearchParams(location.search).get('plan')

  async function handleReset(e) {
    e.preventDefault()
    if (!email) { setError('Enter your email address above first'); return }
    setResetLoading(true); setError('')
    try {
      await sendPasswordReset(email)
      setResetSent(true)
    } catch { setError('Could not send reset email. Try again.') }
    finally { setResetLoading(false) }
  }

  async function handleLogin(e) {
    e.preventDefault()
    if (!email || !password) { setError('Please fill in all fields'); return }
    setLoading(true); setError('')
    try {
      const data = await signIn(email, password)
      if (data.error || data.error_description || data.msg || data.message) {
        setError(data.error_description || data.msg || data.message || data.error || 'Login failed')
        return
      }
      if (data.access_token) {
        const userData = {
          id:     data.user?.id,
          email:  data.user?.email || email,
          name:   data.user?.user_metadata?.full_name || data.user?.user_metadata?.name || email?.split('@')[0] || 'User',
          avatar: data.user?.user_metadata?.avatar_url || null,
          token:  data.access_token,
          refresh: data.refresh_token || null,
        }
        localStorage.setItem('ib_session', JSON.stringify(userData))
        navigate('/dashboard')
      }
    } catch { setError('Connection failed. Try again.') }
    finally { setLoading(false) }
  }

  return (
    <AuthLayout title="Welcome back" sub="Sign in to your Komently account" plan={plan}>
      <GoogleBtn label="Continue with Google" />
      <Divider />
      <form onSubmit={handleLogin}>
        <label style={labelStyle}>Email address</label>
        <InputField type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        <label style={labelStyle}>Password</label>
        <InputField type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} style={{ marginBottom: 8 }} />
        <div style={{ textAlign: 'right', marginBottom: resetSent ? 12 : 24 }}>
          <span
            onClick={() => { setResetMode(m => !m); setResetSent(false); setError('') }}
            style={{ color: '#6a6a77', fontSize: 12, cursor: 'pointer', transition: 'color .2s' }}
            onMouseEnter={e => { e.target.style.color = '#a3e635' }}
            onMouseLeave={e => { e.target.style.color = '#6a6a77' }}
          >Forgot password?</span>
        </div>

        {resetMode && !resetSent && (
          <div style={{ background: 'rgba(163,230,53,0.04)', border: '1px solid rgba(163,230,53,0.15)', borderRadius: 10, padding: '14px 16px', marginBottom: 20 }}>
            <p style={{ color: '#8a8a99', fontSize: 12, lineHeight: 1.7, margin: '0 0 12px', fontFamily: 'Inter, sans-serif' }}>
              Enter your email above, then click the button below to receive a reset link.
            </p>
            <button type="button" onClick={handleReset} disabled={resetLoading} style={{
              width: '100%', background: 'transparent', border: '1px solid rgba(163,230,53,0.3)',
              color: '#a3e635', borderRadius: 8, padding: '9px', fontSize: 13,
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, cursor: resetLoading ? 'not-allowed' : 'pointer',
              opacity: resetLoading ? 0.6 : 1, transition: 'all .2s'
            }}
              onMouseEnter={e => { if (!resetLoading) e.currentTarget.style.background = 'rgba(163,230,53,0.08)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
            >{resetLoading ? 'Sending…' : 'Send reset link'}</button>
          </div>
        )}

        {resetSent && (
          <div style={{ background: 'rgba(163,230,53,0.06)', border: '1px solid rgba(163,230,53,0.2)', borderRadius: 10, padding: '12px 16px', marginBottom: 20, textAlign: 'center' }}>
            <div style={{ color: '#a3e635', fontSize: 13, fontWeight: 600, fontFamily: 'Space Grotesk, sans-serif', marginBottom: 4 }}>✓ Reset link sent</div>
            <div style={{ color: '#6a6a77', fontSize: 12, fontFamily: 'Inter, sans-serif' }}>Check your inbox at <strong style={{ color: '#8a8a99' }}>{email}</strong></div>
          </div>
        )}

        {error && <ErrorBox msg={error} />}
        <button type="submit" disabled={loading} style={btnStyle}
          onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = '#84cc16'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(163,230,53,0.25)' } }}
          onMouseLeave={e => { e.currentTarget.style.background = '#a3e635'; e.currentTarget.style.boxShadow = 'none' }}
        >{loading ? <Spinner /> : 'Sign in →'}</button>
      </form>
      <p style={{ textAlign: 'center', color: '#3a3a44', fontSize: 13, marginTop: 24 }}>
        No account yet?{' '}
        <Link to={`/signup${plan ? `?plan=${plan}` : ''}`} style={{ color: '#a3e635', fontWeight: 600, textDecoration: 'none' }}>Create one</Link>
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
    <AuthLayout title="Check your email" sub="Almost there — one more step">
      <div style={{ textAlign: 'center', padding: '16px 0' }}>
        <div style={{ fontSize: 52, marginBottom: 20 }}>📬</div>
        <p style={{ color: '#8a8a99', fontSize: 14, lineHeight: 1.9 }}>
          We sent a confirmation link to<br />
          <strong style={{ color: '#f2f2f2' }}>{email}</strong><br /><br />
          Click the link to activate your account.<br />
          <span style={{ color: '#3a3a44', fontSize: 12 }}>Redirecting to login...</span>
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
        <InputField type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        <label style={labelStyle}>Password</label>
        <InputField type="password" placeholder="Min 6 characters" value={password} onChange={e => setPassword(e.target.value)} />
        <label style={labelStyle}>Confirm password</label>
        <InputField type="password" placeholder="Repeat your password" value={confirm} onChange={e => setConfirm(e.target.value)} style={{ marginBottom: 6 }} />
        <div style={{ marginBottom: 22 }} />
        {error && <ErrorBox msg={error} />}
        <button type="submit" disabled={loading} style={btnStyle}
          onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = '#84cc16'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(163,230,53,0.25)' } }}
          onMouseLeave={e => { e.currentTarget.style.background = '#a3e635'; e.currentTarget.style.boxShadow = 'none' }}
        >
          {loading ? <Spinner /> : plan ? `Continue to ${plan} →` : 'Create account →'}
        </button>
      </form>
      <p style={{ textAlign: 'center', color: '#3a3a44', fontSize: 13, marginTop: 24 }}>
        Already have an account?{' '}
        <Link to={`/login${plan ? `?plan=${plan}` : ''}`} style={{ color: '#a3e635', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
      </p>
      <p style={{ textAlign: 'center', color: '#2a2a2e', fontSize: 11, marginTop: 16 }}>By signing up you agree to our Terms of Service</p>
    </AuthLayout>
  )
}
