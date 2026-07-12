import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../useAuth.js'

// ─── Scroll-reveal hook ───────────────────────────────────────────────────────
function useReveal(threshold = 0.08) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect() } },
      { threshold }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [threshold])
  return [ref, visible]
}

// ─── Cursor-tracking spotlight card ──────────────────────────────────────────
function GlowCard({ children, style = {} }) {
  const ref = useRef(null)
  const [pos, setPos]     = useState({ x: 200, y: 200 })
  const [active, setActive] = useState(false)

  return (
    <div
      ref={ref}
      onMouseMove={e => {
        const r = ref.current.getBoundingClientRect()
        setPos({ x: e.clientX - r.left, y: e.clientY - r.top })
      }}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      style={{
        ...style,
        position: 'relative',
        borderColor: active ? '#252528' : '#1a1a1e',
        transform:   active ? 'translateY(-5px)' : 'none',
        boxShadow:   active ? '0 24px 64px rgba(0,0,0,0.5)' : 'none',
        transition:  'border-color .3s, transform .4s cubic-bezier(0.22,1,.36,1), box-shadow .4s cubic-bezier(0.22,1,.36,1)',
      }}
    >
      {/* Spotlight layer */}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: 'inherit', pointerEvents: 'none', zIndex: 0,
        background: `radial-gradient(450px circle at ${pos.x}px ${pos.y}px, rgba(163,230,53,0.07), transparent 60%)`,
        opacity: active ? 1 : 0,
        transition: 'opacity .35s ease',
      }} />
      <div style={{ position: 'relative', zIndex: 1, height: '100%' }}>{children}</div>
    </div>
  )
}

// ─── FAQ with grid-row smooth accordion ──────────────────────────────────────
function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false)

  return (
    <div style={{
      border: '1px solid',
      borderColor: open ? 'rgba(163,230,53,0.22)' : '#1a1a1e',
      borderRadius: 14, overflow: 'hidden',
      background: open ? 'rgba(163,230,53,0.025)' : '#0d0d0f',
      transition: 'border-color .35s cubic-bezier(0.4,0,0.2,1), background .35s',
    }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', padding: '22px 26px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          background: 'none', color: '#f2f2f2',
          fontFamily: 'Space Grotesk, sans-serif', fontSize: 15, fontWeight: 600,
          textAlign: 'left', cursor: 'pointer', gap: 16,
        }}
      >
        <span>{q}</span>
        <div style={{
          width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
          background: open ? 'rgba(163,230,53,0.1)' : '#161618',
          border: '1px solid ' + (open ? 'rgba(163,230,53,0.28)' : '#2a2a2e'),
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all .35s cubic-bezier(0.4,0,0.2,1)',
        }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform .4s cubic-bezier(0.4,0,0.2,1)',
          }}>
            <path d="M2.5 4.5L6 8L9.5 4.5" stroke={open ? '#a3e635' : '#8a8a99'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </button>

      {/* CSS grid-row trick — no JS measurement, buttery smooth */}
      <div style={{
        display: 'grid',
        gridTemplateRows: open ? '1fr' : '0fr',
        transition: 'grid-template-rows .4s cubic-bezier(0.4,0,0.2,1)',
      }}>
        <div style={{ overflow: 'hidden' }}>
          <div style={{ padding: '0 26px 24px', borderTop: '1px solid rgba(163,230,53,0.08)' }}>
            <p style={{ paddingTop: 18, color: '#8a8a99', lineHeight: 1.9, fontSize: 14 }}>{a}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Dodo payment links ───────────────────────────────────────────────────────
const DODO_LINKS = {
  starter: 'https://checkout.dodopayments.com/buy/pdt_0Nfprw3UCpLjRLEXKt6R8?quantity=1&redirect_url=https://komently.in%2Fsuccess',
  growth:  'https://checkout.dodopayments.com/buy/pdt_0Nfpuqo4G1HgmvYmGgT2D?quantity=1&redirect_url=https://komently.in%2Fsuccess',
  pro:     'https://checkout.dodopayments.com/buy/pdt_0Nfpv31HTYXtpJrMpJJ52?quantity=1&redirect_url=https://komently.in%2Fsuccess',
}

// ─── Shared micro-components ──────────────────────────────────────────────────
function CheckIcon() {
  return (
    <div style={{
      width: 18, height: 18, borderRadius: '50%', flexShrink: 0, marginTop: 1,
      background: 'rgba(163,230,53,0.1)', border: '1px solid rgba(163,230,53,0.22)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
        <path d="M1.5 4.5L3.5 6.5L7.5 2.5" stroke="#a3e635" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  )
}

function Arrow({ size = 14, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
      <path d="M3 7h8M8 4l3 3-3 3" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

// ─── Pricing card ─────────────────────────────────────────────────────────────
function PricingCard({ name, price, comments, features, popular, visible, delay }) {
  const { user } = useAuth()
  const navigate = useNavigate()

  const baseLink = DODO_LINKS[name.toLowerCase()] || '#'
  const payLink  = baseLink !== '#' && user?.email
    ? `${baseLink}&email=${encodeURIComponent(user.email)}`
    : baseLink

  function handleBuy(e) {
    if (!user) {
      e.preventDefault()
      navigate(`/signup?plan=${name.toLowerCase()}`)
    }
    // if logged in, href opens checkout with email pre-filled
  }

  return (
    <div style={{
      flex: 1, minWidth: 260,
      border: '1px solid ' + (popular ? 'rgba(163,230,53,0.38)' : '#1a1a1e'),
      borderRadius: 22, padding: '40px 32px',
      background: popular
        ? 'linear-gradient(160deg, rgba(163,230,53,0.08) 0%, rgba(163,230,53,0.02) 60%, #080808 100%)'
        : '#0d0d0f',
      position: 'relative',
      animation: popular ? 'glowBorder 3.5s ease-in-out infinite' : 'none',
      opacity:   visible ? 1 : 0,
      transform: visible ? 'none' : 'translateY(36px)',
      transition: `opacity .7s cubic-bezier(0.22,1,.36,1) ${delay}ms, transform .7s cubic-bezier(0.22,1,.36,1) ${delay}ms`,
    }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-7px)'
        e.currentTarget.style.boxShadow = popular
          ? '0 32px 80px rgba(163,230,53,0.14)'
          : '0 32px 60px rgba(0,0,0,0.5)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'none'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {popular && (
        <div style={{
          position: 'absolute', top: -15, left: '50%', transform: 'translateX(-50%)',
          background: 'linear-gradient(90deg, #a3e635, #84cc16, #a3e635)',
          backgroundSize: '200% auto',
          animation: 'badgeSweep 3s linear infinite',
          color: '#080808', fontSize: 10, fontWeight: 800,
          padding: '5px 18px', borderRadius: 100,
          fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '0.1em',
          boxShadow: '0 4px 24px rgba(163,230,53,0.5)', whiteSpace: 'nowrap',
        }}>⚡ MOST POPULAR</div>
      )}

      <div style={{ marginBottom: 8, fontSize: 11, color: '#5a5a66', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif' }}>{name}</div>
      <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: 56, fontWeight: 900, lineHeight: 1, letterSpacing: '-0.04em', marginBottom: 8 }}>
        ${price}
      </div>
      <div style={{ marginBottom: 28 }}>
        <span style={{ background: 'rgba(163,230,53,0.1)', border: '1px solid rgba(163,230,53,0.2)', borderRadius: 100, padding: '4px 12px', color: '#a3e635', fontSize: 12, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif' }}>
          {comments.toLocaleString()} comments
        </span>
      </div>

      <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #1f1f24 30%, #1f1f24 70%, transparent)', marginBottom: 26 }} />

      {features.map((f, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 12, color: '#8a8a99', fontSize: 13, lineHeight: 1.5 }}>
          <CheckIcon /> {f}
        </div>
      ))}

      <a href={payLink} onClick={handleBuy} style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        marginTop: 30, padding: '15px 0',
        background: popular ? '#a3e635' : 'transparent',
        border: '1px solid ' + (popular ? '#a3e635' : '#2a2a2e'),
        color: popular ? '#080808' : '#f2f2f2',
        borderRadius: 12, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 14,
        transition: 'all .25s cubic-bezier(0.22,1,.36,1)', textDecoration: 'none',
      }}
        onMouseEnter={e => {
          if (!popular) { e.currentTarget.style.borderColor = 'rgba(163,230,53,0.4)'; e.currentTarget.style.color = '#a3e635'; e.currentTarget.style.background = 'rgba(163,230,53,0.05)' }
          else { e.currentTarget.style.background = '#84cc16'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(163,230,53,0.35)' }
        }}
        onMouseLeave={e => {
          if (!popular) { e.currentTarget.style.borderColor = '#2a2a2e'; e.currentTarget.style.color = '#f2f2f2'; e.currentTarget.style.background = 'transparent' }
          else { e.currentTarget.style.background = '#a3e635'; e.currentTarget.style.boxShadow = 'none' }
        }}
      >
        Get {name} <Arrow color={popular ? '#080808' : 'currentColor'} />
      </a>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function Landing() {
  const comments = [
    'Amazing content! 🔥', 'Love this vibe ✨', 'Absolutely stunning!',
    'This is so good! 💯', 'Keep it up! 👏', 'Wow, incredible! 😍',
    'So inspiring ❤️',    'Best post today! 🚀',
  ]
  const [commentIdx, setCommentIdx]       = useState(0)
  const [commentVisible, setCommentVisible] = useState(true)

  // Scroll to hash section after React renders (handles /#pricing etc. from other pages)
  useEffect(() => {
    const hash = window.location.hash
    if (!hash) return
    const id = hash.replace('#', '')
    const tryScroll = (attempts = 0) => {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
      } else if (attempts < 10) {
        setTimeout(() => tryScroll(attempts + 1), 80)
      }
    }
    tryScroll()
  }, [])

  useEffect(() => {
    const t = setInterval(() => {
      setCommentVisible(false)
      setTimeout(() => { setCommentIdx(i => (i + 1) % comments.length); setCommentVisible(true) }, 220)
    }, 2800)
    return () => clearInterval(t)
  }, [])

  // Contact modal
  const [contactOpen, setContactOpen] = useState(false)
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' })
  const [contactStatus, setContactStatus] = useState(null) // null | 'sending' | 'ok' | 'error'

  async function submitContact(e) {
    e.preventDefault()
    setContactStatus('sending')
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      })
      const data = await r.json()
      if (data.ok) {
        setContactStatus('ok')
        setContactForm({ name: '', email: '', message: '' })
      } else {
        setContactStatus('error')
      }
    } catch {
      setContactStatus('error')
    }
  }

  // Section reveal refs
  const [featuresRef,  featuresVis]  = useReveal()
  const [stepsRef,     stepsVis]     = useReveal()
  const [pricingRef,   pricingVis]   = useReveal()
  const [faqRef,       faqVis]       = useReveal()
  const [ctaRef,       ctaVis]       = useReveal()
  const [footerRef,    footerVis]    = useReveal()

  const features = [
    { title: 'Lightning Fast',     desc: 'Posts comments in under a second per post. Process hundreds of posts in minutes with smart rate limiting.' },
    { title: 'Rotating Comments',  desc: 'Add dozens of comment variants. Komently rotates them automatically so they never look spammy.' },
    { title: 'Precise Targeting',  desc: 'Add any post or reel to your queue via URL, right-click, or straight from your Instagram feed.' },
    { title: 'Safe & Undetected',  desc: "Human-like delays and jitter between comments. Uses Instagram's official mobile API." },
    { title: 'Full Analytics',     desc: 'Track every comment: success, failures, timestamps. Export to CSV at any time.' },
    { title: 'Smart Scheduling',   desc: 'Schedule runs at specific times every day. Set it once, let it run on autopilot forever.' },
  ]
  const fColors = ['#a3e635','#60a5fa','#c084fc','#34d399','#fb923c','#fbbf24']
  const fRgb    = ['163,230,53','96,165,250','192,132,252','52,211,153','251,146,60','251,191,36']
  const fStats  = ['< 1s / comment','Auto-rotated','Any post URL','Human-like delays','CSV export','Set & forget']
  const fIcons  = [
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M13 2L4.5 13.5H11L10 22L20.5 10.5H14L13 2Z" stroke="#a3e635" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/></svg>,
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M20 12a8 8 0 0 1-8 8 8 8 0 0 1-8-8 8 8 0 0 1 8-8c2.2 0 4.3.9 5.8 2.3" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round"/><path d="M16 7h4V3" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#c084fc" strokeWidth="2"/><circle cx="12" cy="12" r="4" stroke="#c084fc" strokeWidth="2"/><circle cx="12" cy="12" r="1.5" fill="#c084fc"/></svg>,
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2L4 5v7c0 5.2 3.5 10 8 11.5C17.5 22 21 17.2 21 12V5L12 2z" stroke="#34d399" strokeWidth="2" strokeLinejoin="round"/><path d="M9 12l2 2 4-4" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="13" width="4" height="8" rx="1" stroke="#fb923c" strokeWidth="2"/><rect x="10" y="8" width="4" height="13" rx="1" stroke="#fb923c" strokeWidth="2"/><rect x="17" y="3" width="4" height="18" rx="1" stroke="#fb923c" strokeWidth="2"/></svg>,
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#fbbf24" strokeWidth="2"/><path d="M12 7v5l3.5 3.5" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/></svg>,
  ]

  const faqs = [
    { q: 'Is there a free trial? How do I get free credits?', a: 'Yes! Every new user gets 300 free credits. Just install the extension, open the Settings tab, and click Read Instagram Session while logged into Instagram in Chrome. Your free trial license is created automatically and 300 credits are added. No card or signup required.' },
    { q: 'Is Komently safe to use?',                    a: "Komently uses Instagram's official mobile API with human-like delays between actions. We recommend keeping delay at 15+ seconds between comments to stay safe. Use responsibly." },
    { q: 'How do credits work?',                        a: '1 credit = 1 successfully posted comment. Credits never expire. You only pay once and use them whenever you want.' },
    { q: 'What happens when I run out of credits?',     a: 'The extension will notify you when your balance is low. You can purchase more credits anytime from this page.' },
    { q: 'Do I need to keep Chrome open while running?', a: 'Yes, Chrome needs to stay open while the extension runs, but you do not need to keep the Instagram tab open. The extension works in the background on any tab, so you can browse normally while it runs.' },
    { q: 'Can I use this on multiple Instagram accounts?', a: 'Yes! One license key works across multiple Instagram accounts and browsers. Credits are shared from the same pool, so whether you are running 1 account or multiple, it all comes out of the same balance.' },
    { q: 'How do I get my license key after purchase?', a: 'After payment, your license key is shown instantly on the confirmation page. You can also find it anytime in your Dashboard under your account.' },
  ]

  return (
    <div>
      <Navbar />

      {/* ════════════════════════════════════════════════════
          HERO
      ════════════════════════════════════════════════════ */}
      <section style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '140px 24px 100px', textAlign: 'center',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* ── Ambient background ── */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
          {/* Grid */}
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(163,230,53,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(163,230,53,0.025) 1px, transparent 1px)', backgroundSize: '72px 72px' }} />
          {/* Vignette — fades grid at edges */}
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 100% 80% at 50% 50%, transparent 20%, #080808 80%)' }} />

          {/* Orb 1 — primary lime */}
          <div style={{
            position: 'absolute', width: 700, height: 700, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(163,230,53,0.12) 0%, transparent 70%)',
            filter: 'blur(60px)',
            top: '-20%', left: '5%',
            animation: 'orbFloat1 22s ease-in-out infinite',
          }} />
          {/* Orb 2 — secondary green */}
          <div style={{
            position: 'absolute', width: 600, height: 600, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(74,222,128,0.08) 0%, transparent 70%)',
            filter: 'blur(80px)',
            top: '10%', right: '0%',
            animation: 'orbFloat2 28s ease-in-out infinite',
          }} />
          {/* Orb 3 — subtle fill */}
          <div style={{
            position: 'absolute', width: 400, height: 400, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(163,230,53,0.06) 0%, transparent 70%)',
            filter: 'blur(40px)',
            bottom: '10%', left: '30%',
            animation: 'orbFloat3 18s ease-in-out infinite',
          }} />

          {/* Noise grain */}
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            opacity: 0.025,
          }} />
        </div>

        {/* ── Hero content ── */}
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 780, margin: '0 auto' }}>
          {/* Badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(163,230,53,0.06)', border: '1px solid rgba(163,230,53,0.16)',
            borderRadius: 100, padding: '7px 18px', marginBottom: 40,
            animation: 'fadeUp .9s cubic-bezier(0.22,1,.36,1) .05s both',
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#a3e635', boxShadow: '0 0 10px rgba(163,230,53,0.9)', animation: 'pulse 2s infinite' }} />
            <span style={{ color: '#a3e635', fontSize: 12, fontWeight: 600, fontFamily: 'Space Grotesk, sans-serif' }}>Instant, human-like comment automation</span>
          </div>

          {/* Headline */}
          <h1 style={{
            fontSize: 'clamp(54px, 9.5vw, 104px)',
            fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900,
            marginBottom: 24, lineHeight: 1.0, letterSpacing: '-0.04em',
            overflow: 'visible', paddingBottom: 8,
            animation: 'fadeUp .9s cubic-bezier(0.22,1,.36,1) .18s both',
          }}>
            Automate your<br />
            <span className="gradient-text">Instagram growth</span>
          </h1>

          {/* Subtitle */}
          <p style={{
            fontSize: 18, color: '#8a8a99', maxWidth: 480, margin: '0 auto 48px',
            lineHeight: 1.8, fontFamily: 'Inter, sans-serif',
            animation: 'fadeUp .9s cubic-bezier(0.22,1,.36,1) .32s both',
          }}>
            Komently comments on hundreds of Instagram posts for you — rotating your messages automatically so you reach more people and grow your following on autopilot.
          </p>

          {/* CTAs */}
          <div style={{
            display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 56,
            animation: 'fadeUp .9s cubic-bezier(0.22,1,.36,1) .46s both',
          }}>
            <a href="#pricing" style={{
              background: '#a3e635', color: '#080808', padding: '15px 36px',
              borderRadius: 12, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 15,
              display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none',
              transition: 'background .2s, transform .3s cubic-bezier(0.22,1,.36,1), box-shadow .3s',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = '#84cc16'; e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)'; e.currentTarget.style.boxShadow = '0 16px 50px rgba(163,230,53,0.32)' }}
              onMouseLeave={e => { e.currentTarget.style.background = '#a3e635'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
            >
              Start for $12 <Arrow color="#080808" />
            </a>
            <Link to="/dashboard" style={{
              color: '#8a8a99', padding: '15px 36px',
              border: '1px solid #1a1a1e', borderRadius: 12,
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: 15,
              display: 'inline-block', textDecoration: 'none', background: 'rgba(255,255,255,0.02)',
              transition: 'all .3s cubic-bezier(0.22,1,.36,1)',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#2e2e35'; e.currentTarget.style.color = '#f2f2f2'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#1a1a1e'; e.currentTarget.style.color = '#8a8a99'; e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.transform = 'none' }}
            >Check balance</Link>
          </div>

          {/* Free trial note */}
          <p style={{
            marginTop: -40, marginBottom: 56, fontSize: 13, color: '#8a8a99', fontFamily: 'Inter, sans-serif',
            animation: 'fadeUp .9s cubic-bezier(0.22,1,.36,1) .52s both',
          }}>
            <span style={{ color: '#a3e635', fontWeight: 600 }}>Free trial:</span> get 300 free credits when you install the extension and connect your Instagram. No card required.
          </p>

          {/* Live comment preview — fades in then floats */}
          <div style={{
            display: 'inline-block', textAlign: 'left',
            background: '#0d0d0f', border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 18, overflow: 'hidden',
            boxShadow: '0 40px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.05)',
            minWidth: 320,
            animation: 'fadeUp .9s cubic-bezier(0.22,1,.36,1) .62s both, floatWindow 7s ease-in-out 1.6s infinite',
          }}>
            {/* Chrome bar */}
            <div style={{ padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.03)' }}>
              <div style={{ display: 'flex', gap: 5 }}>
                {['#f87171','#fbbf24','#a3e635'].map(c => (
                  <div key={c} style={{ width: 9, height: 9, borderRadius: '50%', background: c, opacity: 0.55 }} />
                ))}
              </div>
              <div style={{ flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: 5, padding: '3px 10px', display: 'flex', alignItems: 'center', gap: 6, margin: '0 8px' }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#a3e635', boxShadow: '0 0 6px rgba(163,230,53,0.9)', animation: 'pulse 1.6s infinite' }} />
                <span style={{ color: '#3a3a44', fontSize: 11, fontFamily: 'Inter, sans-serif' }}>komently · running</span>
              </div>
            </div>
            {/* Content row */}
            <div style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg, #a3e635, #4ade80)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, flexShrink: 0 }}>🤖</div>
              <div>
                <div style={{ color: '#3a3a44', fontSize: 10, marginBottom: 5, fontFamily: 'Inter, sans-serif', letterSpacing: '0.06em' }}>posting comment...</div>
                <div style={{
                  color: '#f2f2f2', fontSize: 14, fontWeight: 600,
                  fontFamily: 'Space Grotesk, sans-serif',
                  opacity: commentVisible ? 1 : 0,
                  transform: commentVisible ? 'none' : 'translateY(4px)',
                  transition: 'opacity .2s ease, transform .2s ease',
                }}>"{comments[commentIdx]}"</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════
          STATS TICKER
      ════════════════════════════════════════════════════ */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '16px 0', overflow: 'hidden', background: '#060606' }}>
        <div style={{ display: 'flex', animation: 'marquee 30s linear infinite', whiteSpace: 'nowrap' }}>
          {[0, 1].map(outer => (
            <div key={outer} style={{ display: 'flex', flexShrink: 0 }}>
              {[
                ['< 1s',  'Per Comment'], ['$12',  'Starts At'], ['0',    'Monthly Fees'],
                ['1:1',   'Credit per Comment'], ['1,000', 'Starter Credits'], ['10,000', 'Pro Credits'],
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 44px' }}>
                  <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 17, color: '#a3e635' }}>{item[0]}</span>
                  <span style={{ color: '#6a6a77', fontSize: 12, fontFamily: 'Inter, sans-serif' }}>{item[1]}</span>
                  <span style={{ color: '#1a1a1e', marginLeft: 8 }}>·</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ════════════════════════════════════════════════════
          FEATURES
      ════════════════════════════════════════════════════ */}
      <section id="features" style={{ padding: '128px 48px 64px', maxWidth: 1100, margin: '0 auto' }}>
        <div ref={featuresRef}>
          {/* Section header */}
          <div style={{
            textAlign: 'center', marginBottom: 72,
            opacity:   featuresVis ? 1 : 0,
            transform: featuresVis ? 'none' : 'translateY(28px)',
            transition: 'opacity .8s cubic-bezier(0.22,1,.36,1), transform .8s cubic-bezier(0.22,1,.36,1)',
          }}>
            <div className="section-eyebrow" style={{ justifyContent: 'center' }}>Features</div>
            <h2 style={{ fontSize: 'clamp(34px,5vw,54px)', marginBottom: 18, letterSpacing: '-0.03em' }}>
              Everything you need to<br />grow on Instagram
            </h2>
            <p style={{ color: '#8a8a99', fontSize: 15, maxWidth: 440, margin: '0 auto', lineHeight: 1.8 }}>
              Built for creators who want more reach and engagement — without commenting on hundreds of posts by hand.
            </p>
          </div>

          {/* Cards grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
            {features.map((f, i) => (
              <GlowCard key={i} style={{
                padding: '30px', borderRadius: 18,
                background: `linear-gradient(140deg, rgba(${fRgb[i]},0.05) 0%, #090909 55%)`,
                border: `1px solid rgba(${fRgb[i]},0.13)`,
                opacity:   featuresVis ? 1 : 0,
                transform: featuresVis ? 'none' : 'translateY(36px)',
                transition: `opacity .7s cubic-bezier(0.22,1,.36,1) ${i * 80 + 100}ms, transform .7s cubic-bezier(0.22,1,.36,1) ${i * 80 + 100}ms`,
              }}>
                {/* Icon + stat row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 14, flexShrink: 0,
                    background: `rgba(${fRgb[i]},0.08)`, border: `1px solid rgba(${fRgb[i]},0.2)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {fIcons[i]}
                  </div>
                  <div style={{ background: `rgba(${fRgb[i]},0.07)`, border: `1px solid rgba(${fRgb[i]},0.14)`, borderRadius: 100, padding: '5px 13px' }}>
                    <span style={{ color: fColors[i], fontSize: 11, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '0.05em' }}>{fStats[i]}</span>
                  </div>
                </div>
                <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 18, marginBottom: 10, letterSpacing: '-0.02em', lineHeight: 1.2 }}>{f.title}</div>
                <div style={{ color: '#6a6a77', fontSize: 13, lineHeight: 1.85 }}>{f.desc}</div>
              </GlowCard>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════
          HOW IT WORKS
      ════════════════════════════════════════════════════ */}
      <section id="how-it-works" style={{ padding: '64px 48px', borderTop: '1px solid rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.04)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 50% 100%, rgba(163,230,53,0.05) 0%, transparent 60%)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 1060, margin: '0 auto', position: 'relative' }}>
          <div ref={stepsRef}>
            {/* Header */}
            <div style={{
              textAlign: 'center', marginBottom: 36,
              opacity:   stepsVis ? 1 : 0,
              transform: stepsVis ? 'none' : 'translateY(28px)',
              transition: 'opacity .8s cubic-bezier(0.22,1,.36,1), transform .8s cubic-bezier(0.22,1,.36,1)',
            }}>
              <div className="section-eyebrow" style={{ justifyContent: 'center' }}>How it works</div>
              <h2 style={{ fontSize: 'clamp(34px,5vw,54px)', letterSpacing: '-0.03em' }}>
                Up and running in<br />3 simple steps
              </h2>
            </div>

            {/* Step cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>

              {/* ── Step 1 ── */}
              <div style={{
                background: '#0d0d0f', border: '1px solid #1a1a1e', borderRadius: 20, padding: '32px',
                position: 'relative', overflow: 'hidden',
                opacity:   stepsVis ? 1 : 0,
                transform: stepsVis ? 'none' : 'translateY(36px)',
                transition: 'opacity .7s cubic-bezier(0.22,1,.36,1) 100ms, transform .7s cubic-bezier(0.22,1,.36,1) 100ms',
              }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(163,230,53,0.55), transparent)' }} />
                <div style={{ position: 'absolute', top: -4, right: 14, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 100, color: 'rgba(163,230,53,0.07)', lineHeight: 1, userSelect: 'none', pointerEvents: 'none' }}>01</div>
                <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 20, marginBottom: 10, marginTop: 4, letterSpacing: '-0.02em', lineHeight: 1.25 }}>Install the Extension</div>
                <div style={{ color: '#8a8a99', fontSize: 13, lineHeight: 1.9 }}>Add Komently to Chrome in under a minute. Then open Settings, click Read Instagram Session, and you instantly get <span style={{ color: '#a3e635', fontWeight: 600 }}>300 free trial credits</span>. No card required.</div>
                {/* Chrome store mockup */}
                <div style={{ background: '#080808', border: '1px solid #1f1f24', borderRadius: 14, padding: 16, marginTop: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 11, background: 'linear-gradient(135deg, #a3e635, #4ade80)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 900, color: '#080808', fontFamily: 'Space Grotesk, sans-serif', flexShrink: 0 }}>I</div>
                    <div>
                      <div style={{ color: '#f2f2f2', fontSize: 13, fontWeight: 600, fontFamily: 'Space Grotesk, sans-serif', marginBottom: 3 }}>Komently</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ color: '#a3e635', fontSize: 11 }}>★★★★★</span>
                        <span style={{ color: '#3a3a44', fontSize: 11, fontFamily: 'Inter, sans-serif' }}>4.9 · 2.4k users</span>
                      </div>
                    </div>
                  </div>
                  <a href="https://chromewebstore.google.com/detail/komently/kgfjfhakaffigheaioakfngggomgmhjo" target="_blank" rel="noreferrer" style={{ display: 'block', background: '#a3e635', color: '#080808', borderRadius: 9, padding: '10px 0', textAlign: 'center', fontSize: 13, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', textDecoration: 'none' }}>+ Add to Chrome</a>
                </div>
              </div>

              {/* ── Step 2 ── */}
              <div style={{
                background: '#0d0d0f', border: '1px solid #1a1a1e', borderRadius: 20, padding: '32px',
                position: 'relative', overflow: 'hidden',
                opacity:   stepsVis ? 1 : 0,
                transform: stepsVis ? 'none' : 'translateY(36px)',
                transition: 'opacity .7s cubic-bezier(0.22,1,.36,1) 240ms, transform .7s cubic-bezier(0.22,1,.36,1) 240ms',
              }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(163,230,53,0.55), transparent)' }} />
                <div style={{ position: 'absolute', top: -4, right: 14, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 100, color: 'rgba(163,230,53,0.07)', lineHeight: 1, userSelect: 'none', pointerEvents: 'none' }}>02</div>
                <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 20, marginBottom: 10, marginTop: 4, letterSpacing: '-0.02em', lineHeight: 1.25 }}>Add Posts & Comments</div>
                <div style={{ color: '#8a8a99', fontSize: 13, lineHeight: 1.9 }}>Paste post URLs or add directly from your feed. Write comment variants and we rotate them automatically.</div>
                {/* Queue mockup */}
                <div style={{ background: '#080808', border: '1px solid #1f1f24', borderRadius: 14, padding: '14px 16px', marginTop: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <span style={{ color: '#3a3a44', fontSize: 10, fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>Queue</span>
                    <span style={{ background: 'rgba(163,230,53,0.08)', border: '1px solid rgba(163,230,53,0.15)', borderRadius: 100, color: '#a3e635', fontSize: 10, fontWeight: 700, padding: '2px 8px', fontFamily: 'Space Grotesk, sans-serif' }}>3 posts</span>
                  </div>
                  {[
                    { url: 'instagram.com/p/Cx7abc', done: true },
                    { url: 'instagram.com/p/Dq2xyz', done: true },
                    { url: 'instagram.com/p/Ew3new', done: false },
                  ].map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: i < 2 ? '1px solid #111116' : 'none' }}>
                      <div style={{ width: 18, height: 18, borderRadius: '50%', flexShrink: 0, background: item.done ? 'rgba(163,230,53,0.1)' : 'rgba(255,255,255,0.03)', border: `1px solid ${item.done ? 'rgba(163,230,53,0.3)' : '#252528'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ color: item.done ? '#a3e635' : '#252528', fontSize: 9, lineHeight: 1 }}>{item.done ? '✓' : '·'}</span>
                      </div>
                      <span style={{ color: item.done ? '#3a3a44' : '#8a8a99', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.url}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Step 3 ── */}
              <div style={{
                background: '#0d0d0f', border: '1px solid #1a1a1e', borderRadius: 20, padding: '32px',
                position: 'relative', overflow: 'hidden',
                opacity:   stepsVis ? 1 : 0,
                transform: stepsVis ? 'none' : 'translateY(36px)',
                transition: 'opacity .7s cubic-bezier(0.22,1,.36,1) 380ms, transform .7s cubic-bezier(0.22,1,.36,1) 380ms',
              }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(163,230,53,0.55), transparent)' }} />
                <div style={{ position: 'absolute', top: -4, right: 14, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 100, color: 'rgba(163,230,53,0.07)', lineHeight: 1, userSelect: 'none', pointerEvents: 'none' }}>03</div>
                <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 20, marginBottom: 10, marginTop: 4, letterSpacing: '-0.02em', lineHeight: 1.25 }}>Hit Run & Relax</div>
                <div style={{ color: '#8a8a99', fontSize: 13, lineHeight: 1.9 }}>Click Run and watch comments get posted automatically. Track everything live in the History tab.</div>
                {/* Progress mockup */}
                <div style={{ background: '#080808', border: '1px solid #1f1f24', borderRadius: 14, padding: 16, marginTop: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#a3e635', boxShadow: '0 0 8px rgba(163,230,53,0.9)', animation: 'pulse 1.6s infinite' }} />
                      <span style={{ color: '#a3e635', fontSize: 12, fontWeight: 600, fontFamily: 'Space Grotesk, sans-serif' }}>Running</span>
                    </div>
                    <span style={{ color: '#3a3a44', fontSize: 11, fontFamily: 'Inter, sans-serif' }}>47 / 65 posts</span>
                  </div>
                  <div style={{ background: '#1a1a1e', borderRadius: 100, height: 5, marginBottom: 14, overflow: 'hidden' }}>
                    <div style={{ width: '73%', height: '100%', background: 'linear-gradient(90deg, #84cc16, #a3e635)', borderRadius: 100, transition: 'width 1s ease' }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <div style={{ background: 'rgba(163,230,53,0.06)', border: '1px solid rgba(163,230,53,0.12)', borderRadius: 10, padding: '10px 12px' }}>
                      <div style={{ color: '#a3e635', fontSize: 20, fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif', lineHeight: 1, marginBottom: 4 }}>47</div>
                      <div style={{ color: '#3a3a44', fontSize: 10, fontFamily: 'Inter, sans-serif' }}>Comments done</div>
                    </div>
                    <div style={{ background: '#111116', border: '1px solid #1f1f24', borderRadius: 10, padding: '10px 12px' }}>
                      <div style={{ color: '#f2f2f2', fontSize: 20, fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif', lineHeight: 1, marginBottom: 4 }}>~2m</div>
                      <div style={{ color: '#3a3a44', fontSize: 10, fontFamily: 'Inter, sans-serif' }}>Time left</div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════
          PRICING
      ════════════════════════════════════════════════════ */}
      <section id="pricing" style={{ padding: '64px 48px', maxWidth: 1100, margin: '0 auto' }}>
        <div ref={pricingRef} className="pricing-stack">
          <div className="pricing-head" style={{
            textAlign: 'center', marginBottom: 36,
            opacity:   pricingVis ? 1 : 0,
            transform: pricingVis ? 'none' : 'translateY(28px)',
            transition: 'opacity .8s cubic-bezier(0.22,1,.36,1), transform .8s cubic-bezier(0.22,1,.36,1)',
          }}>
            <div className="section-eyebrow" style={{ justifyContent: 'center' }}>Pricing</div>
            <h2 style={{ fontSize: 'clamp(34px,5vw,54px)', marginBottom: 18, letterSpacing: '-0.03em' }}>Simple, one-time pricing</h2>
            <p style={{ color: '#8a8a99', fontSize: 15, lineHeight: 1.8 }}>Buy credits once, use them whenever. No subscriptions, no surprises.</p>
          </div>

          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'stretch' }}>
            <PricingCard name="Starter" price={12} comments={1000}  visible={pricingVis} delay={100} features={['1,000 comments included','All features unlocked','History & analytics','Email support','≈ $0.012 per comment']} />
            <PricingCard name="Growth"  price={49} comments={5000}  visible={pricingVis} delay={220} popular features={['5,000 comments included','All features unlocked','History & analytics','Priority support','≈ $0.010 per comment']} />
            <PricingCard name="Pro"     price={99} comments={10000} visible={pricingVis} delay={340} features={['10,000 comments included','All features unlocked','History & analytics','Dedicated support','≈ $0.010 per comment']} />
          </div>

          <p style={{
            textAlign: 'center', color: '#6a6a77', fontSize: 12, marginTop: 36, lineHeight: 1.8,
            opacity:   pricingVis ? 1 : 0,
            transition: 'opacity .8s cubic-bezier(0.22,1,.36,1) .5s',
          }}>
            After purchase, your license key is shown on the confirmation page. Paste it in the extension Settings tab to activate.
          </p>

          {/* ── Free trial banner (moves above the cards on mobile via .trial-banner) ── */}
          <div className="trial-banner" style={{
            marginTop: 28,
            background: 'linear-gradient(135deg, rgba(163,230,53,0.08), rgba(163,230,53,0.03))',
            border: '1px solid rgba(163,230,53,0.18)',
            borderRadius: 20, padding: '30px 36px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 20,
            opacity:   pricingVis ? 1 : 0,
            transform: pricingVis ? 'none' : 'translateY(28px)',
            transition: 'opacity .8s cubic-bezier(0.22,1,.36,1) .6s, transform .8s cubic-bezier(0.22,1,.36,1) .6s',
          }}>
            <div>
              <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 'clamp(20px, 3vw, 26px)', letterSpacing: '-0.02em', marginBottom: 6 }}>
                Start with <span style={{ color: '#a3e635' }}>300 free credits</span>
              </div>
              <div style={{ color: '#8a8a99', fontSize: 14, lineHeight: 1.7 }}>
                Try first and decide later. Install the extension, connect your Instagram, and your free trial starts. No card required.
              </div>
            </div>
            <a
              href="https://chromewebstore.google.com/detail/komently/kgfjfhakaffigheaioakfngggomgmhjo"
              target="_blank" rel="noreferrer"
              style={{
                background: '#a3e635', color: '#080808', padding: '14px 32px',
                borderRadius: 12, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 14,
                display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none', whiteSpace: 'nowrap',
                transition: 'background .2s, transform .3s cubic-bezier(0.22,1,.36,1), box-shadow .3s', flexShrink: 0,
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#84cc16'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(163,230,53,0.3)' }}
              onMouseLeave={e => { e.currentTarget.style.background = '#a3e635'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
            >Start Free Trial <Arrow color="#080808" /></a>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════
          FAQ
      ════════════════════════════════════════════════════ */}
      <section id="faq" style={{ padding: '64px 48px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        <div style={{ maxWidth: 680, margin: '0 auto' }}>
          <div ref={faqRef}>
            <div style={{
              textAlign: 'center', marginBottom: 36,
              opacity:   faqVis ? 1 : 0,
              transform: faqVis ? 'none' : 'translateY(28px)',
              transition: 'opacity .8s cubic-bezier(0.22,1,.36,1), transform .8s cubic-bezier(0.22,1,.36,1)',
            }}>
              <div className="section-eyebrow" style={{ justifyContent: 'center' }}>FAQ</div>
              <h2 style={{ fontSize: 'clamp(34px,5vw,54px)', letterSpacing: '-0.03em' }}>Got questions?</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {faqs.map((item, i) => (
                <div key={i} style={{
                  opacity:   faqVis ? 1 : 0,
                  transform: faqVis ? 'none' : 'translateY(20px)',
                  transition: `opacity .6s cubic-bezier(0.22,1,.36,1) ${i * 80 + 100}ms, transform .6s cubic-bezier(0.22,1,.36,1) ${i * 80 + 100}ms`,
                }}>
                  <FAQItem q={item.q} a={item.a} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════
          CTA
      ════════════════════════════════════════════════════ */}
      <section style={{ padding: '64px 48px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(163,230,53,0.05) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div ref={ctaRef} style={{
          maxWidth: 560, margin: '0 auto', position: 'relative',
          opacity:   ctaVis ? 1 : 0,
          transform: ctaVis ? 'none' : 'translateY(32px)',
          transition: 'opacity .9s cubic-bezier(0.22,1,.36,1), transform .9s cubic-bezier(0.22,1,.36,1)',
        }}>
          <div className="section-eyebrow" style={{ justifyContent: 'center' }}>Get started</div>
          <h2 style={{ fontSize: 'clamp(40px,6.5vw,72px)', marginBottom: 20, letterSpacing: '-0.04em' }}>
            Ready to grow<br /><span className="gradient-text">on autopilot?</span>
          </h2>
          <p style={{ color: '#8a8a99', fontSize: 15, marginBottom: 48, lineHeight: 1.8 }}>
            Join thousands of creators using Komently to grow their Instagram presence automatically.
          </p>
          <a href="#pricing" style={{
            background: '#a3e635', color: '#080808', padding: '17px 44px',
            borderRadius: 14, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 16,
            display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none',
            transition: 'background .2s, transform .35s cubic-bezier(0.22,1,.36,1), box-shadow .35s',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = '#84cc16'; e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'; e.currentTarget.style.boxShadow = '0 24px 70px rgba(163,230,53,0.3)' }}
            onMouseLeave={e => { e.currentTarget.style.background = '#a3e635'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
          >
            Get started today <Arrow size={16} color="#080808" />
          </a>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════
          FOOTER
      ════════════════════════════════════════════════════ */}
      <footer ref={footerRef} style={{
        borderTop: '1px solid rgba(255,255,255,0.05)', background: '#080808',
        opacity:   footerVis ? 1 : 0,
        transition: 'opacity 1s cubic-bezier(0.22,1,.36,1)',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 48px 28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '48px 64px', marginBottom: 64 }}>
            {/* Brand */}
            <div style={{ maxWidth: 260 }}>
              <a href="/" onClick={e => { e.preventDefault(); window.location.href = '/' }}
                style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18, textDecoration: 'none', cursor: 'pointer' }}>
                <img src="/logo.png" alt="Komently" style={{ width: 30, height: 30, borderRadius: 8, objectFit: 'cover' }} />
                <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 20, letterSpacing: '-0.01em', color: '#f2f2f2' }}>Komently</span>
              </a>
              <p style={{ color: '#6a6a77', fontSize: 13, lineHeight: 1.9, marginBottom: 22 }}>
                Automate your Instagram growth with rotating comments. Built for creators who want real engagement at scale.
              </p>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(163,230,53,0.05)', border: '1px solid rgba(163,230,53,0.1)', borderRadius: 100, padding: '6px 14px' }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#a3e635', boxShadow: '0 0 6px rgba(163,230,53,0.8)', animation: 'pulse 2s infinite' }} />
                <span style={{ color: '#a3e635', fontSize: 11, fontWeight: 600, fontFamily: 'Space Grotesk, sans-serif' }}>Service operational</span>
              </div>
            </div>

            {/* Links */}
            <div style={{ display: 'flex', gap: 64, flexWrap: 'wrap' }}>
              {[
                { title: 'Product', links: [['#features','Features'],['#pricing','Pricing'],['#how-it-works','How it works'],['#faq','FAQ']] },
                { title: 'Account', links: [['/dashboard','My Dashboard'],['#pricing','Buy Credits']] },
                { title: 'Support', links: [['__contact__','Contact us'],['__contact__','Report issue'],['#faq','Help & FAQ']] },
              ].map(col => (
                <div key={col.title}>
                  <div style={{ color: '#5a5a66', fontSize: 11, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 22 }}>{col.title}</div>
                  {col.links.map(([href, label]) => (
                    href === '__contact__'
                      ? <button key={label} onClick={() => { setContactOpen(true); setContactStatus(null) }} style={{ display: 'block', background: 'none', border: 'none', padding: 0, color: '#6a6a77', fontSize: 13, marginBottom: 14, transition: 'color .2s ease', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}
                          onMouseEnter={e => { e.target.style.color = '#f2f2f2' }}
                          onMouseLeave={e => { e.target.style.color = '#6a6a77' }}
                        >{label}</button>
                      : <a key={label} href={href} style={{ display: 'block', color: '#6a6a77', fontSize: 13, marginBottom: 14, transition: 'color .2s ease', textDecoration: 'none' }}
                          onMouseEnter={e => { e.target.style.color = '#f2f2f2' }}
                          onMouseLeave={e => { e.target.style.color = '#6a6a77' }}
                        >{label}</a>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', marginBottom: 28 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
            <span style={{ color: '#6a6a77', fontSize: 12, fontFamily: 'Inter, sans-serif' }}>© 2026 Komently. All rights reserved.</span>
            <div style={{ display: 'flex', gap: 28 }}>
              {[['Privacy Policy', '/privacy'], ['Terms of Service', '#']].map(([label, href]) => (
                <a key={label} href={href} style={{ color: '#6a6a77', fontSize: 12, transition: 'color .2s ease', textDecoration: 'none' }}
                  onMouseEnter={e => { e.target.style.color = '#f2f2f2' }}
                  onMouseLeave={e => { e.target.style.color = '#6a6a77' }}
                >{label}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* ── Contact Modal ── */}
      {contactOpen && (
        <div onClick={e => { if (e.target === e.currentTarget) setContactOpen(false) }} style={{
          position: 'fixed', inset: 0, zIndex: 999,
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24
        }}>
          <div style={{
            background: '#0d0d0f', border: '1px solid #1f1f24', borderRadius: 20,
            padding: '40px', width: '100%', maxWidth: 480,
            boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
            position: 'relative'
          }}>
            {/* Close button */}
            <button onClick={() => setContactOpen(false)} style={{
              position: 'absolute', top: 20, right: 20, background: 'rgba(255,255,255,0.05)',
              border: '1px solid #1f1f24', borderRadius: 8, color: '#8a8a99',
              width: 32, height: 32, cursor: 'pointer', fontSize: 16, display: 'flex',
              alignItems: 'center', justifyContent: 'center'
            }}>×</button>

            <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 20, marginBottom: 6 }}>Contact support</div>
            <div style={{ color: '#6a6a77', fontSize: 13, fontFamily: 'Inter, sans-serif', marginBottom: 28 }}>We'll get back to you within 24 hours.</div>

            {contactStatus === 'ok' ? (
              <div style={{ textAlign: 'center', padding: '32px 0' }}>
                <div style={{ fontSize: 40, marginBottom: 16 }}>✅</div>
                <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Message sent!</div>
                <div style={{ color: '#6a6a77', fontSize: 14, fontFamily: 'Inter, sans-serif', marginBottom: 24 }}>We'll reply to your email soon.</div>
                <button onClick={() => setContactOpen(false)} style={{
                  background: '#a3e635', color: '#080808', border: 'none', borderRadius: 10,
                  padding: '12px 28px', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700,
                  fontSize: 14, cursor: 'pointer'
                }}>Done</button>
              </div>
            ) : (
              <form onSubmit={submitContact}>
                {[
                  { label: 'Your name', key: 'name', type: 'text', placeholder: 'Jane Smith' },
                  { label: 'Email address', key: 'email', type: 'email', placeholder: 'jane@example.com' },
                ].map(({ label, key, type, placeholder }) => (
                  <div key={key} style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', color: '#8a8a99', fontSize: 12, fontFamily: 'Inter, sans-serif', fontWeight: 500, marginBottom: 6 }}>{label}</label>
                    <input
                      type={type}
                      required
                      placeholder={placeholder}
                      value={contactForm[key]}
                      onChange={e => setContactForm(f => ({ ...f, [key]: e.target.value }))}
                      style={{
                        width: '100%', background: '#080808', border: '1px solid #1f1f24',
                        borderRadius: 10, padding: '11px 14px', color: '#f2f2f2',
                        fontFamily: 'Inter, sans-serif', fontSize: 14, outline: 'none',
                        boxSizing: 'border-box', transition: 'border-color .2s'
                      }}
                      onFocus={e => { e.target.style.borderColor = '#a3e635' }}
                      onBlur={e => { e.target.style.borderColor = '#1f1f24' }}
                    />
                  </div>
                ))}

                <div style={{ marginBottom: 24 }}>
                  <label style={{ display: 'block', color: '#8a8a99', fontSize: 12, fontFamily: 'Inter, sans-serif', fontWeight: 500, marginBottom: 6 }}>Message</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe your issue or question..."
                    value={contactForm.message}
                    onChange={e => setContactForm(f => ({ ...f, message: e.target.value }))}
                    style={{
                      width: '100%', background: '#080808', border: '1px solid #1f1f24',
                      borderRadius: 10, padding: '11px 14px', color: '#f2f2f2',
                      fontFamily: 'Inter, sans-serif', fontSize: 14, outline: 'none',
                      boxSizing: 'border-box', resize: 'vertical', transition: 'border-color .2s'
                    }}
                    onFocus={e => { e.target.style.borderColor = '#a3e635' }}
                    onBlur={e => { e.target.style.borderColor = '#1f1f24' }}
                  />
                </div>

                {contactStatus === 'error' && (
                  <div style={{ color: '#f87171', fontSize: 13, fontFamily: 'Inter, sans-serif', marginBottom: 16 }}>
                    Something went wrong. Please try again.
                  </div>
                )}

                <button type="submit" disabled={contactStatus === 'sending'} style={{
                  width: '100%', background: '#a3e635', color: '#080808', border: 'none',
                  borderRadius: 10, padding: '13px', fontFamily: 'Space Grotesk, sans-serif',
                  fontWeight: 700, fontSize: 15, cursor: contactStatus === 'sending' ? 'not-allowed' : 'pointer',
                  opacity: contactStatus === 'sending' ? 0.7 : 1, transition: 'opacity .2s'
                }}>
                  {contactStatus === 'sending' ? 'Sending…' : 'Send message'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
