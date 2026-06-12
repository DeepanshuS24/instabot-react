import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../useAuth.js'

const NAV_LINKS = [['Features','#features'],['Pricing','#pricing'],['How it works','#how-it-works'],['FAQ','#faq']]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 860 : false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, signOut } = useAuth()
  const location = useLocation()
  const isLanding = location.pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    const onResize = () => {
      const mobile = window.innerWidth < 860
      setIsMobile(mobile)
      if (!mobile) setMenuOpen(false)
    }
    window.addEventListener('scroll', onScroll)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const solidBg = scrolled || menuOpen

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      padding: isMobile ? '0 16px' : '0 48px', height: '64px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: solidBg ? 'rgba(8,8,8,0.92)' : 'transparent',
      backdropFilter: solidBg ? 'blur(24px)' : 'none',
      borderBottom: solidBg ? '1px solid rgba(255,255,255,0.05)' : '1px solid transparent',
      transition: 'all 0.3s ease',
    }}>

      {/* Logo + hanging free-trial tag */}
      <div style={{ position: 'relative' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }} onClick={() => setMenuOpen(false)}>
          <img src="/logo.png" alt="Komently" style={{ width: 30, height: 30, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
          <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 18, letterSpacing: '-0.01em' }}>
            Komently
          </span>
        </Link>

        {isLanding && (
          <a
            href="https://chromewebstore.google.com/detail/komently/kgfjfhakaffigheaioakfngggomgmhjo"
            target="_blank" rel="noreferrer" title="Get 300 free credits"
            style={{
              position: 'absolute', top: 'calc(100% + 2px)', left: 38,
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              textDecoration: 'none', transformOrigin: 'top center',
              animation: 'swingTag 3.4s ease-in-out infinite', zIndex: 99,
            }}
            onMouseEnter={e => { e.currentTarget.style.animationPlayState = 'paused' }}
            onMouseLeave={e => { e.currentTarget.style.animationPlayState = 'running' }}
          >
            {/* attachment knot */}
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#a3e635', boxShadow: '0 0 6px rgba(163,230,53,0.8)', flexShrink: 0 }} />
            {/* thread */}
            <span style={{ width: 1.5, height: 16, background: 'linear-gradient(180deg, rgba(163,230,53,0.9), rgba(163,230,53,0.35))', flexShrink: 0 }} />
            {/* banner */}
            <span style={{
              background: '#a3e635', color: '#080808',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 11,
              letterSpacing: '0.02em', padding: '5px 12px', borderRadius: 7, whiteSpace: 'nowrap',
              boxShadow: '0 6px 20px rgba(163,230,53,0.35)',
            }}>🎁 Free Trial</span>
          </a>
        )}
      </div>

      {/* Center nav links — desktop only, absolutely centered */}
      {isLanding && !isMobile && (
        <div style={{
          position: 'absolute', left: '50%', transform: 'translateX(-50%)',
          display: 'flex', alignItems: 'center', gap: 4,
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: 100, padding: '4px 6px'
        }}>
          {NAV_LINKS.map(([label, href]) => (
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
            <Link to="/dashboard" style={{
              color: '#8a8a99', fontSize: 13, padding: '7px 16px',
              border: '1px solid #1f1f24', borderRadius: 8, transition: 'all 0.2s',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500, textDecoration: 'none'
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#2e2e35'; e.currentTarget.style.color = '#f2f2f2' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#1f1f24'; e.currentTarget.style.color = '#8a8a99' }}
            >Dashboard</Link>
            {!isMobile && (
              <button onClick={signOut} style={{
                background: 'transparent', border: '1px solid #1f1f24', color: '#5a5a66',
                fontSize: 13, padding: '7px 16px', borderRadius: 8, cursor: 'pointer',
                fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500, transition: 'all 0.2s'
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(248,113,113,0.4)'; e.currentTarget.style.color = '#f87171' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#1f1f24'; e.currentTarget.style.color = '#5a5a66' }}
              >Sign out</button>
            )}
          </>
        ) : (
          <>
            {!isMobile && (
              <Link to="/login" style={{
                color: '#5a5a66', fontSize: 13, padding: '7px 16px',
                border: '1px solid #1f1f24', borderRadius: 8, transition: 'all 0.2s',
                fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500, textDecoration: 'none'
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#2e2e35'; e.currentTarget.style.color = '#f2f2f2' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#1f1f24'; e.currentTarget.style.color = '#5a5a66' }}
              >Login</Link>
            )}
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

        {/* Hamburger — mobile only */}
        {isMobile && (
          <button onClick={() => setMenuOpen(o => !o)} aria-label="Menu" style={{
            background: 'rgba(255,255,255,0.03)', border: '1px solid #1f1f24', borderRadius: 8,
            width: 36, height: 34, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 4, cursor: 'pointer', padding: 0,
          }}>
            <span style={{ display: 'block', width: 16, height: 2, borderRadius: 2, background: '#d4d4e0', transition: 'transform 0.25s, opacity 0.25s', transform: menuOpen ? 'translateY(6px) rotate(45deg)' : 'none' }} />
            <span style={{ display: 'block', width: 16, height: 2, borderRadius: 2, background: '#d4d4e0', transition: 'opacity 0.25s', opacity: menuOpen ? 0 : 1 }} />
            <span style={{ display: 'block', width: 16, height: 2, borderRadius: 2, background: '#d4d4e0', transition: 'transform 0.25s, opacity 0.25s', transform: menuOpen ? 'translateY(-6px) rotate(-45deg)' : 'none' }} />
          </button>
        )}
      </div>

      {/* Mobile dropdown menu */}
      {isMobile && menuOpen && (
        <div style={{
          position: 'absolute', top: 64, left: 0, right: 0,
          background: 'rgba(8,8,8,0.97)', backdropFilter: 'blur(24px)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          padding: '8px 16px 16px', display: 'flex', flexDirection: 'column',
          animation: 'slideDown 0.25s cubic-bezier(0.22,1,.36,1) both',
        }}>
          {isLanding && NAV_LINKS.map(([label, href]) => (
            <a key={label} href={href} onClick={() => setMenuOpen(false)} style={{
              color: '#d4d4e0', fontSize: 15, padding: '13px 4px', textDecoration: 'none',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500,
              borderBottom: '1px solid rgba(255,255,255,0.05)',
            }}>{label}</a>
          ))}
          {user ? (
            <button onClick={() => { setMenuOpen(false); signOut() }} style={{
              background: 'transparent', border: 'none', color: '#f87171', textAlign: 'left',
              fontSize: 15, padding: '13px 4px', cursor: 'pointer',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500,
            }}>Sign out</button>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)} style={{
              color: '#d4d4e0', fontSize: 15, padding: '13px 4px', textDecoration: 'none',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500,
            }}>Login</Link>
          )}
        </div>
      )}
    </nav>
  )
}
