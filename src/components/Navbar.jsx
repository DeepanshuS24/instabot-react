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
              // knot lands under the "o" of Komently (text starts at 40px; K ≈ 13px, o-center ≈ 58px)
              // card attaches near its top-left corner so it extends rightward, not off-screen
              position: 'absolute', top: 21, left: 48,
              display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
              textDecoration: 'none', transformOrigin: '10px 0',
              animation: 'swingTag 3.4s ease-in-out infinite', zIndex: 99,
            }}
            onMouseMove={e => {
              // tag tilts away from the cursor like being pushed — pivot stays at the knot
              const el = e.currentTarget
              const r = el.getBoundingClientRect()
              const ratio = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2))
              el.style.animation = 'none'
              el.style.transition = 'transform 0.35s cubic-bezier(0.22,1,.36,1)'
              el.style.transform = `rotate(${(-ratio * 9).toFixed(1)}deg)`
            }}
            onMouseLeave={e => {
              const el = e.currentTarget
              el.style.transition = 'transform 0.6s cubic-bezier(0.22,1,.36,1)'
              el.style.transform = 'rotate(2.5deg)'
              setTimeout(() => {
                el.style.transition = ''
                el.style.transform = ''
                el.style.animation = 'swingTag 4s ease-in-out infinite'
              }, 600)
            }}
          >
            {/* thread — loose slack string draping down to the center of the card */}
            {isMobile ? (
              <svg width="110" height="60" viewBox="0 0 110 60" fill="none" style={{ display: 'block', marginBottom: -2 }}>
                <path stroke="#a3e635" strokeWidth="1.1" strokeLinecap="round" opacity="0.9" fill="none" d="M10 2 C12 26, 50 36, 90 58">
                  <animate
                    attributeName="d"
                    values="M10 2 C12 26, 50 36, 90 58; M10 2 C4 30, 42 44, 88 58; M10 2 C12 26, 50 36, 90 58"
                    keyTimes="0; 0.5; 1"
                    calcMode="spline" keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
                    dur="4s" repeatCount="indefinite" />
                </path>
                <circle cx="10" cy="2.5" r="1.8" fill="#a3e635" />
              </svg>
            ) : (
              <svg width="110" height="120" viewBox="0 0 110 120" fill="none" style={{ display: 'block', marginBottom: -2 }}>
                <path stroke="#a3e635" strokeWidth="1.1" strokeLinecap="round" opacity="0.9" fill="none" d="M10 2 C14 50, 55 68, 90 116">
                  <animate
                    attributeName="d"
                    values="M10 2 C14 50, 55 68, 90 116; M10 2 C2 54, 45 78, 88 116; M10 2 C14 50, 55 68, 90 116"
                    keyTimes="0; 0.5; 1"
                    calcMode="spline" keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
                    dur="4s" repeatCount="indefinite" />
                </path>
                <circle cx="10" cy="2.5" r="1.8" fill="#a3e635" />
              </svg>
            )}
            {/* banner */}
            <span style={{
              display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2,
              background: '#a3e635', color: '#080808',
              fontFamily: 'Space Grotesk, sans-serif',
              padding: '10px 16px 11px', borderRadius: 11, whiteSpace: 'nowrap',
              boxShadow: '0 10px 32px rgba(163,230,53,0.38)',
            }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 9, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.7 }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#080808" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 12v9H4v-9" /><path d="M2 7h20v5H2z" /><path d="M12 22V7" />
                  <path d="M12 7s-2-5-5-5-2.5 5 0 5h5z" /><path d="M12 7s2-5 5-5 2.5 5 0 5h-5z" />
                </svg>
                Free Trial
              </span>
              <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: '-0.01em', lineHeight: 1.2 }}>Get 300 free credits</span>
              <span style={{ fontSize: 11, fontWeight: 600, opacity: 0.78, lineHeight: 1.2 }}>Install the extension →</span>
            </span>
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
