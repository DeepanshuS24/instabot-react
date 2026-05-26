import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../useAuth.js'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const { user, signOut } = useAuth()
  const location = useLocation()
  const isLanding = location.pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      padding: '0 48px', height: '64px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: scrolled ? 'rgba(8,8,8,0.92)' : 'transparent',
      backdropFilter: scrolled ? 'blur(24px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(255,255,255,0.05)' : '1px solid transparent',
      transition: 'all 0.3s ease',
    }}>

      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: 'linear-gradient(135deg, #a3e635, #4ade80)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, fontWeight: 900, color: '#080808',
          fontFamily: 'Space Grotesk, sans-serif',
          flexShrink: 0
        }}>I</div>
        <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 18, letterSpacing: '-0.01em' }}>
          insta<span style={{ color: '#3a3a44' }}>bot</span>
        </span>
      </Link>

      {/* Center nav links */}
      {isLanding && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 4,
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: 100, padding: '4px 6px'
        }}>
          {[['Features','#features'],['Pricing','#pricing'],['How it works','#how-it-works'],['FAQ','#faq']].map(([label, href]) => (
            <a key={label} href={href} style={{
              color: '#5a5a66', fontSize: 13, padding: '6px 14px', borderRadius: 100,
              transition: 'color 0.2s, background 0.2s', textDecoration: 'none',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500
            }}
              onMouseEnter={e => { e.target.style.color = '#f2f2f2'; e.target.style.background = 'rgba(255,255,255,0.06)' }}
              onMouseLeave={e => { e.target.style.color = '#5a5a66'; e.target.style.background = 'transparent' }}
            >{label}</a>
          ))}
        </div>
      )}

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {user ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 4 }}>
              {user.avatar
                ? <img src={user.avatar} alt="" style={{ width: 28, height: 28, borderRadius: '50%', border: '2px solid #2e2e35' }} />
                : <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#a3e635', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#080808', fontFamily: 'Space Grotesk, sans-serif' }}>{(user.name || user.email || '?')[0].toUpperCase()}</div>
              }
              <span style={{ color: '#5a5a66', fontSize: 13, fontFamily: 'Inter, sans-serif' }}>{user.name || user.email}</span>
            </div>
            <Link to="/dashboard" style={{
              color: '#8a8a99', fontSize: 13, padding: '7px 16px',
              border: '1px solid #1f1f24', borderRadius: 8, transition: 'all 0.2s',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500, textDecoration: 'none'
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#2e2e35'; e.currentTarget.style.color = '#f2f2f2' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#1f1f24'; e.currentTarget.style.color = '#8a8a99' }}
            >Dashboard</Link>
            <button onClick={signOut} style={{
              background: 'transparent', border: '1px solid #1f1f24', color: '#5a5a66',
              fontSize: 13, padding: '7px 16px', borderRadius: 8, cursor: 'pointer',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500, transition: 'all 0.2s'
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(248,113,113,0.4)'; e.currentTarget.style.color = '#f87171' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#1f1f24'; e.currentTarget.style.color = '#5a5a66' }}
            >Sign out</button>
          </>
        ) : (
          <>
            <Link to="/login" style={{
              color: '#5a5a66', fontSize: 13, padding: '7px 16px',
              border: '1px solid #1f1f24', borderRadius: 8, transition: 'all 0.2s',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500, textDecoration: 'none'
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#2e2e35'; e.currentTarget.style.color = '#f2f2f2' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#1f1f24'; e.currentTarget.style.color = '#5a5a66' }}
            >Login</Link>
            <Link to="/signup" style={{
              background: '#a3e635', color: '#080808', fontSize: 13, fontWeight: 700,
              padding: '7px 18px', borderRadius: 8, textDecoration: 'none',
              fontFamily: 'Space Grotesk, sans-serif', transition: 'background 0.2s, box-shadow 0.2s'
            }}
              onMouseEnter={e => { e.currentTarget.style.background = '#84cc16'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(163,230,53,0.25)' }}
              onMouseLeave={e => { e.currentTarget.style.background = '#a3e635'; e.currentTarget.style.boxShadow = 'none' }}
            >Sign up →</Link>
          </>
        )}
      </div>
    </nav>
  )
}
