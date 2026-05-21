import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { sbGet } from '../supabase.js'

export default function Success() {
  const params     = new URLSearchParams(window.location.search)
  const status     = params.get('status')
  const email      = params.get('customer_email') || params.get('email')
  const [key, setKey]         = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'succeeded' && email) {
      // Wait 3 seconds for webhook to create the key then fetch it
      setTimeout(async () => {
        try {
          const rows = await sbGet('license_keys', {
            'email': `eq.${email}`,
            'order': 'created_at.desc',
            'limit': '1',
            'select': 'license_key,plan,credits_total'
          })
          if (rows && rows.length > 0) setKey(rows[0].license_key)
        } catch (e) { console.error(e) }
        setLoading(false)
      }, 3000)
    } else {
      setLoading(false)
    }
  }, [])

  function copyKey() {
    navigator.clipboard.writeText(key)
    alert('Copied!')
  }

  return (
    <div style={{ minHeight: '100vh', background: '#080808' }}>
      <Navbar />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '24px' }}>
        <div style={{ background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 20, padding: '48px 40px', maxWidth: 520, width: '100%', textAlign: 'center' }}>
          {status === 'succeeded' ? (
            <>
              <div style={{ fontSize: 64, marginBottom: 20 }}>🎉</div>
              <h2 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 28, marginBottom: 12 }}>Payment successful!</h2>

              {loading ? (
                <>
                  <p style={{ color: '#8a8a99', fontSize: 14, marginBottom: 24 }}>Generating your license key...</p>
                  <div style={{ width: 32, height: 32, border: '3px solid #1f1f24', borderTopColor: '#a3e635', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 24px' }} />
                </>
              ) : key ? (
                <>
                  <p style={{ color: '#8a8a99', fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>Your license key:</p>
                  <div style={{ background: '#161618', border: '1px solid #2e2e35', borderRadius: 10, padding: '20px 16px', marginBottom: 12, cursor: 'pointer' }} onClick={copyKey}>
                    <div style={{ fontFamily: 'DM Mono, monospace', fontSize: 20, letterSpacing: '0.12em', color: '#a3e635', fontWeight: 700 }}>{key}</div>
                    <div style={{ color: '#5a5a66', fontSize: 11, marginTop: 8 }}>Click to copy</div>
                  </div>
                  <p style={{ color: '#8a8a99', fontSize: 13, lineHeight: 1.7, marginBottom: 28 }}>
                    Go to your Dashboard, paste this key and click Activate. Your credits will be ready instantly.
                  </p>
                </>
              ) : (
                <>
                  <p style={{ color: '#8a8a99', fontSize: 14, lineHeight: 1.7, marginBottom: 8 }}>Your license key has been sent to</p>
                  <div style={{ background: '#161618', border: '1px solid #2e2e35', borderRadius: 8, padding: '10px 16px', marginBottom: 24, fontFamily: 'DM Mono, monospace', color: '#a3e635', fontSize: 14 }}>
                    {email || 'your email'}
                  </div>
                  <p style={{ color: '#8a8a99', fontSize: 13, lineHeight: 1.7, marginBottom: 28 }}>
                    Check your inbox. You can also find your key in the Dashboard.
                  </p>
                </>
              )}

              <Link to="/dashboard" style={{ display: 'block', background: '#a3e635', color: '#080808', padding: '13px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 15, textAlign: 'center', textDecoration: 'none' }}>
                Go to Dashboard
              </Link>
            </>
          ) : (
            <>
              <div style={{ fontSize: 64, marginBottom: 20 }}>❌</div>
              <h2 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 28, marginBottom: 12 }}>Payment failed</h2>
              <p style={{ color: '#8a8a99', fontSize: 14, marginBottom: 28 }}>Something went wrong. Please try again.</p>
              <a href="/#pricing" style={{ display: 'block', background: '#a3e635', color: '#080808', padding: '13px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 15, textAlign: 'center', textDecoration: 'none' }}>
                Try again
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  )
}