import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'

export default function Success() {
  const params  = new URLSearchParams(window.location.search)
  const status  = params.get('status')
  const email   = params.get('customer_email') || params.get('email')
  const [key, setKey]         = useState('')
  const [copied, setCopied]   = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status !== 'succeeded' || !email) { setLoading(false); return }

    let cancelled = false
    // The webhook may still be writing the key when this page loads.
    // Poll every 2s (up to ~20s) until the key appears instead of a single shot.
    const MAX_ATTEMPTS = 10
    const DELAY = 2000

    async function fetchKey() {
      try {
        const res  = await fetch('/api/license', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, keyOnly: true })
        })
        const data = await res.json()
        if (data.found) return data.license.license_key
      } catch (e) { console.error(e) }
      return null
    }

    async function poll() {
      for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
        await new Promise(r => setTimeout(r, DELAY))
        if (cancelled) return
        const found = await fetchKey()
        if (cancelled) return
        if (found) { setKey(found); setLoading(false); return }
      }
      // Gave up — fall back to the "check your Dashboard" message
      if (!cancelled) setLoading(false)
    }

    poll()
    return () => { cancelled = true }
  }, [])

  function copyKey() {
    navigator.clipboard.writeText(key).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    })
  }

  return (
    <div style={{ minHeight: '100vh', background: '#080808', position: 'relative' }}>
      <Navbar />
      {/* Background glow */}
      <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse 60% 40% at 50% 50%, rgba(163,230,53,0.05) 0%, transparent 65%)', pointerEvents: 'none' }} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '24px', position: 'relative', zIndex: 1 }}>
        <div style={{
          background: '#0d0d0f', border: '1px solid #1a1a1e',
          borderRadius: 24, padding: '52px 44px', maxWidth: 500, width: '100%', textAlign: 'center',
          boxShadow: '0 40px 100px rgba(0,0,0,0.6)'
        }}>
          {status === 'succeeded' ? (
            <>
              {/* Success icon */}
              <div style={{
                width: 72, height: 72, borderRadius: '50%', margin: '0 auto 24px',
                background: 'rgba(163,230,53,0.08)', border: '1px solid rgba(163,230,53,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32
              }}>🎉</div>

              <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 28, marginBottom: 10, letterSpacing: '-0.02em' }}>Payment successful!</h2>
              <p style={{ color: '#5a5a66', fontSize: 14, marginBottom: 32, lineHeight: 1.7 }}>
                Your license key is ready to use.
              </p>

              {loading ? (
                <div style={{ padding: '20px 0 28px' }}>
                  <div style={{ color: '#5a5a66', fontSize: 13, marginBottom: 20, fontFamily: 'Inter, sans-serif' }}>Generating your license key...</div>
                  <div style={{ width: 32, height: 32, border: '3px solid #1a1a1e', borderTopColor: '#a3e635', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto' }} />
                </div>

              ) : key ? (
                <div style={{ marginBottom: 28 }}>
                  <div style={{ color: '#5a5a66', fontSize: 12, marginBottom: 12, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Your License Key</div>
                  <div
                    onClick={copyKey}
                    style={{
                      background: copied ? 'rgba(163,230,53,0.06)' : '#111116',
                      border: '1px solid ' + (copied ? 'rgba(163,230,53,0.3)' : '#2a2a2e'),
                      borderRadius: 12, padding: '20px 20px 14px', cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 18, letterSpacing: '0.12em', color: '#a3e635', fontWeight: 400, marginBottom: 10 }}>{key}</div>
                    <div style={{ color: copied ? '#a3e635' : '#3a3a44', fontSize: 11, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600 }}>
                      {copied ? '✓ Copied to clipboard' : 'Click to copy'}
                    </div>
                  </div>
                  <p style={{ color: '#5a5a66', fontSize: 13, lineHeight: 1.75, marginTop: 18 }}>
                    Paste this in the extension Settings tab to activate your credits.
                  </p>
                </div>

              ) : (
                <div style={{ marginBottom: 28 }}>
                  <div style={{ fontSize: 36, marginBottom: 14 }}>🔑</div>
                  <p style={{ color: '#8a8a99', fontSize: 14, lineHeight: 1.75, marginBottom: 8 }}>
                    Your license key is ready — head to your Dashboard to find it.
                  </p>
                  <p style={{ color: '#5a5a66', fontSize: 13, lineHeight: 1.75 }}>
                    It's linked to <strong style={{ color: '#f2f2f2' }}>{email || 'your account'}</strong> and available anytime under your account.
                  </p>
                </div>
              )}

              <Link to="/dashboard" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                background: '#a3e635', color: '#080808', padding: '14px',
                borderRadius: 12, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700,
                fontSize: 15, textAlign: 'center', textDecoration: 'none', transition: 'all 0.2s'
              }}
                onMouseEnter={e => { e.currentTarget.style.background = '#84cc16'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(163,230,53,0.25)' }}
                onMouseLeave={e => { e.currentTarget.style.background = '#a3e635'; e.currentTarget.style.boxShadow = 'none' }}
              >
                Go to Dashboard →
              </Link>
            </>
          ) : (
            <>
              <div style={{ width: 72, height: 72, borderRadius: '50%', margin: '0 auto 24px', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>❌</div>
              <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 28, marginBottom: 12, letterSpacing: '-0.02em' }}>Payment failed</h2>
              <p style={{ color: '#8a8a99', fontSize: 14, marginBottom: 32, lineHeight: 1.7 }}>Something went wrong. Please try again or contact support.</p>
              <a href="/#pricing" onClick={e => { e.preventDefault(); window.location.href = '/#pricing' }} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                background: '#a3e635', color: '#080808', padding: '14px',
                borderRadius: 12, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700,
                fontSize: 15, textAlign: 'center', textDecoration: 'none', transition: 'all 0.2s'
              }}
                onMouseEnter={e => { e.currentTarget.style.background = '#84cc16' }}
                onMouseLeave={e => { e.currentTarget.style.background = '#a3e635' }}
              >
                Try again →
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
