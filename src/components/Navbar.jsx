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
      background: scrolled ? 'rgba(8,8,8,0.95)' : 'transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? '1px solid #1f1f24' : '1px solid transparent',
      transition: 'all 0.3s ease',
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: 'linear-gradient(135deg, #a3e635, #4ade80)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 15, fontWeight: 800, color: '#080808',
          fontFamily: 'Plus Jakarta Sans, sans-serif'
        }}>I</div>
        <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 19 }}>
          insta<span style={{ color: '#5a5a66' }}>bot</span>
        </span>
      </Link>

      {isLanding && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          {['Features', 'Pricing', 'How it works', 'FAQ'].map(item => (
            <a key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              style={{ color: '#5a5a66', fontSize: 13, transition: 'color 0.2s' }}
              onMouseEnter={e => e.target.style.color = '#f2f2f2'}
              onMouseLeave={e => e.target.style.color = '#5a5a66'}
            >{item}</a>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {user ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 4 }}>
              {user.avatar
                ? <img src={user.avatar} alt="" style={{ width: 28, height: 28, borderRadius: '50%', border: '2px solid #2e2e35' }} />
                : <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#a3e635', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#080808' }}>{(user.name || user.email || '?')[0].toUpperCase()}</div>
              }
              <span style={{ color: '#8a8a99', fontSize: 13 }}>{user.name || user.email}</span>
            </div>
            <Link to="/dashboard" style={{
              color: '#8a8a99', fontSize: 13, padding: '7px 14px',
              border: '1px solid #1f1f24', borderRadius: 8, transition: 'all 0.2s'
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#2e2e35'; e.currentTarget.style.color = '#f2f2f2' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#1f1f24'; e.currentTarget.style.color = '#8a8a99' }}
            >Dashboard</Link>
            <button onClick={signOut} style={{
              background: 'transparent', border: '1px solid #1f1f24', color: '#5a5a66',
              fontSize: 13, padding: '7px 14px', borderRadius: 8, cursor: 'pointer',
              fontFamily: 'DM Mono, monospace', transition: 'all 0.2s'
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#f87171'; e.currentTarget.style.color = '#f87171' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#1f1f24'; e.currentTarget.style.color = '#5a5a66' }}
            >Sign out</button>
          </>
        ) : (
          <>
            <Link to="/login" style={{
              color: '#8a8a99', fontSize: 13, padding: '7px 14px',
              border: '1px solid #1f1f24', borderRadius: 8, transition: 'all 0.2s'
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#2e2e35'; e.currentTarget.style.color = '#f2f2f2' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#1f1f24'; e.currentTarget.style.color = '#8a8a99' }}
            >Login</Link>
            <Link to="/signup" style={{
              background: '#a3e635', color: '#080808', fontSize: 13, fontWeight: 700,
              padding: '7px 16px', borderRadius: 8,
              fontFamily: 'Plus Jakarta Sans, sans-serif', transition: 'background 0.2s'
            }}
              onMouseEnter={e => e.currentTarget.style.background = '#84cc16'}
              onMouseLeave={e => e.currentTarget.style.background = '#a3e635'}
            >Sign up →</Link>
          </>
        )}
      </div>
    </nav>
  )
}