import React from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'

export default function Success() {
  const params = new URLSearchParams(window.location.search)
  const status = params.get('status')
  const email  = params.get('email')

  return (
    <div style={{ minHeight: '100vh', background: '#080808' }}>
      <Navbar />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '24px' }}>
        <div style={{ background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 20, padding: '48px 40px', maxWidth: 480, width: '100%', textAlign: 'center' }}>
          {status === 'succeeded' ? (
            <>
              <div style={{ fontSize: 64, marginBottom: 20 }}>🎉</div>
              <h2 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 28, marginBottom: 12 }}>Payment successful!</h2>
              <p style={{ color: '#8a8a99', fontSize: 14, lineHeight: 1.8, marginBottom: 8 }}>
                Your license key has been sent to
              </p>
              <div style={{ background: '#161618', border: '1px solid #2e2e35', borderRadius: 8, padding: '10px 16px', marginBottom: 24, fontFamily: 'DM Mono, monospace', color: '#a3e635', fontSize: 14 }}>
                {email || 'your email'}
              </div>
              <p style={{ color: '#8a8a99', fontSize: 13, lineHeight: 1.7, marginBottom: 28 }}>
                Check your inbox and spam folder. Once you have the key, paste it in the extension Settings tab to activate your credits.
              </p>
              <Link to="/dashboard" style={{ display: 'block', background: '#a3e635', color: '#080808', padding: '13px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 15, textAlign: 'center', textDecoration: 'none' }}>
                Go to Dashboard →
              </Link>
            </>
          ) : (
            <>
              <div style={{ fontSize: 64, marginBottom: 20 }}>❌</div>
              <h2 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 28, marginBottom: 12 }}>Payment failed</h2>
              <p style={{ color: '#8a8a99', fontSize: 14, marginBottom: 28 }}>Something went wrong. Please try again.</p>
              <a href="/#pricing" style={{ display: 'block', background: '#a3e635', color: '#080808', padding: '13px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 15, textAlign: 'center', textDecoration: 'none' }}>
                Try again →
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  )
}