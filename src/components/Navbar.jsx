import React, { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../useAuth.js'

const NAV_LINKS = [['Features','#features'],['Pricing','#pricing'],['How it works','#how-it-works'],['FAQ','#faq']]
const STORE_URL = 'https://chromewebstore.google.com/detail/komently/kgfjfhakaffigheaioakfngggomgmhjo'

/* Hanging free-trial tag on a physically simulated thread (verlet rope).
   The thread hangs freely under gravity, sways in an idle breeze, and is
   pushed around by the cursor. The card hangs from the rope's end. */
function TrialTag({ isMobile }) {
  const wrapRef = useRef(null)
  const pathRef = useRef(null)
  const cardRef = useRef(null)

  useEffect(() => {
    const segLen = isMobile ? 7 : 8.5
    const segCount = isMobile ? 9 : 13
    const AX = 100, AY = 2 // rope anchor inside the container (sits under the "o")
    const pts = Array.from({ length: segCount + 1 }, (_, i) => ({
      x: AX, y: AY + i * segLen, px: AX, py: AY + i * segLen,
    }))
    const mouse = { x: -9999, y: -9999 }
    let raf
    let t = Math.random() * 10

    const onMove = ev => {
      const r = wrapRef.current?.getBoundingClientRect()
      if (!r) return
      mouse.x = ev.clientX - r.left
      mouse.y = ev.clientY - r.top
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const step = () => {
      t += 0.016
      const n = pts.length

      // integrate
      for (let i = 1; i < n; i++) {
        const p = pts[i]
        const vx = (p.x - p.px) * 0.975
        const vy = (p.y - p.py) * 0.975
        p.px = p.x; p.py = p.y
        p.x += vx + Math.sin(t * 1.2 + i * 0.4) * 0.015 // idle breeze
        p.y += vy + (i >= n - 2 ? 0.7 : 0.45)           // card end is heavier

        // cursor push (large reach near the card so the card itself reacts)
        const reach = i === n - 1 ? 70 : 34
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const dist = Math.hypot(dx, dy)
        if (dist < reach && dist > 0.01) {
          const f = (1 - dist / reach) * 2.6
          p.x += (dx / dist) * f
          p.y += (dy / dist) * f * 0.35
        }
      }

      // satisfy rope constraints
      for (let k = 0; k < 4; k++) {
        pts[0].x = AX; pts[0].y = AY
        for (let i = 0; i < n - 1; i++) {
          const a = pts[i], b = pts[i + 1]
          const dx = b.x - a.x, dy = b.y - a.y
          const d = Math.hypot(dx, dy) || 1e-6
          const diff = (d - segLen) / d
          const wA = i === 0 ? 0 : 0.5
          const wB = i === 0 ? 1 : 0.5
          a.x += dx * diff * wA; a.y += dy * diff * wA
          b.x -= dx * diff * wB; b.y -= dy * diff * wB
        }
      }

      // draw smooth thread through the points
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`
      for (let i = 1; i < n - 1; i++) {
        const xc = (pts[i].x + pts[i + 1].x) / 2
        const yc = (pts[i].y + pts[i + 1].y) / 2
        d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${xc.toFixed(1)} ${yc.toFixed(1)}`
      }
      const end = pts[n - 1], prev = pts[n - 2]
      d += ` L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`
      pathRef.current?.setAttribute('d', d)

      // card follows the rope end, tilting with the last segment
      if (cardRef.current) {
        const deg = Math.max(-16, Math.min(16, Math.atan2(end.x - prev.x, end.y - prev.y) * 57.3 * 0.6))
        cardRef.current.style.transform = `translate(${end.x.toFixed(1)}px, ${end.y.toFixed(1)}px) rotate(${deg.toFixed(1)}deg)`
      }

      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [isMobile])

  return (
    // container anchored so x=100 inside it lands under the "o" of Komently (logo 30 + gap 10 + K ≈ 13 + o/2 ≈ 58)
    <div ref={wrapRef} style={{ position: 'absolute', top: 21, left: -42, width: 320, height: 280, pointerEvents: 'none', zIndex: 99 }}>
      <svg width="320" height="280" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <circle cx="100" cy="2" r="1.8" fill="#a3e635" />
        <path ref={pathRef} stroke="#a3e635" strokeWidth="1.1" strokeLinecap="round" opacity="0.9" fill="none" />
      </svg>
      <a ref={cardRef} href={STORE_URL} target="_blank" rel="noreferrer" title="Get 300 free credits"
        style={{ position: 'absolute', top: 0, left: 0, transformOrigin: '0 0', textDecoration: 'none', pointerEvents: 'auto', willChange: 'transform' }}>
        <span style={{
          display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2,
          transform: 'translateX(-50%)',
          background: '#a3e635', color: '#080808',
          fontFamily: 'Space Grotesk, sans-serif',
          padding: isMobile ? '8px 13px 9px' : '10px 16px 11px', borderRadius: 11, whiteSpace: 'nowrap',
          boxShadow: '0 10px 32px rgba(163,230,53,0.38)',
        }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 9, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.7 }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#080808" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 12v9H4v-9" /><path d="M2 7h20v5H2z" /><path d="M12 22V7" />
              <path d="M12 7s-2-5-5-5-2.5 5 0 5h5z" /><path d="M12 7s2-5 5-5 2.5 5 0 5h-5z" />
            </svg>
            Free Trial
          </span>
          <span style={{ fontSize: isMobile ? 13 : 14, fontWeight: 800, letterSpacing: '-0.01em', lineHeight: 1.2 }}>Get 300 free credits</span>
          <span style={{ fontSize: isMobile ? 10.5 : 11, fontWeight: 600, opacity: 0.78, lineHeight: 1.2 }}>Install the extension →</span>
        </span>
      </a>
    </div>
  )
}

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

        {isLanding && <TrialTag isMobile={isMobile} />}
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
