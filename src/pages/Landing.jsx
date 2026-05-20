import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{
      border: '1px solid',
      borderColor: open ? '#2e2e35' : '#1f1f24',
      borderRadius: 12, overflow: 'hidden', transition: 'border-color 0.2s',
      background: open ? '#0e0e0e' : 'transparent'
    }}>
      <button onClick={() => setOpen(!open)} style={{
        width: '100%', padding: '20px 24px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        background: 'none', color: '#f2f2f2',
        fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 15, fontWeight: 600,
        textAlign: 'left', cursor: 'pointer', gap: 16
      }}>
        <span>{q}</span>
        <svg
          width="18" height="18" viewBox="0 0 18 18" fill="none"
          style={{
            flexShrink: 0,
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s ease'
          }}
        >
          <path d="M4 6.5L9 11.5L14 6.5" stroke="#a3e635" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      {open && (
        <div style={{
          padding: '0 24px 22px',
          color: '#8a8a99', lineHeight: 1.8, fontSize: 14,
          borderTop: '1px solid #1f1f24'
        }}>
          <div style={{ paddingTop: 16 }}>{a}</div>
        </div>
      )}
    </div>
  )
}

var DODO_LINKS = {
  starter: 'https://checkout.dodopayments.com/buy/pdt_0NfGSMDhAo4sgYSdCoZWN?redirect_url=https://instabot-react.vercel.app/success',
  growth:  'https://checkout.dodopayments.com/buy/pdt_0NfGWDDQWOBZ9k25c5ak8?redirect_url=https://instabot-react.vercel.app/success',
  pro:     'https://checkout.dodopayments.com/buy/pdt_0NfGWVtMvoqOkpDaEpJpq?redirect_url=https://instabot-react.vercel.app/success',
}

function PricingCard({ name, price, comments, features, popular }) {
  var planKey = name.toLowerCase()
  var payLink = DODO_LINKS[planKey] || '#'
  var borderCol = popular ? '#a3e635' : '#1f1f24'
  var bgCol = popular ? 'rgba(163,230,53,0.04)' : '#0e0e0e'
  var btnBg = popular ? '#a3e635' : 'transparent'
  var btnBorder = popular ? '#a3e635' : '#2e2e35'
  var btnColor = popular ? '#080808' : '#f2f2f2'

  return (
    <div style={{
      border: '1px solid ' + borderCol,
      borderRadius: 16, padding: '32px',
      background: bgCol,
      position: 'relative', flex: 1, minWidth: 260,
      transition: 'transform 0.2s, box-shadow 0.2s',
    }}
      onMouseEnter={function(e) { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 60px rgba(163,230,53,0.08)' }}
      onMouseLeave={function(e) { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
    >
      {popular && (
        <div style={{
          position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
          background: '#a3e635', color: '#080808', fontSize: 11, fontWeight: 700,
          padding: '4px 14px', borderRadius: 100, fontFamily: 'Plus Jakarta Sans, sans-serif',
          letterSpacing: '0.05em'
        }}>MOST POPULAR</div>
      )}
      <div style={{ marginBottom: 8, fontSize: 12, color: '#5a5a66', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{name}</div>
      <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 48, fontWeight: 900, marginBottom: 4 }}>
        ${price}<span style={{ fontSize: 18, color: '#5a5a66', fontWeight: 400 }}> one-time</span>
      </div>
      <div style={{ color: '#a3e635', fontSize: 13, marginBottom: 24, fontWeight: 600 }}>
        {comments.toLocaleString()} comments
      </div>
      <div style={{ height: 1, background: '#1f1f24', marginBottom: 24 }} />
      {features.map(function(f, i) {
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, color: '#8a8a99', fontSize: 13 }}>
            <span style={{ color: '#a3e635', flexShrink: 0 }}>✓</span> {f}
          </div>
        )
      })}
      
        href={payLink}
        style={{
          display: 'block', marginTop: 28, padding: '13px 0',
          background: btnBg,
          border: '1px solid ' + btnBorder,
          color: btnColor,
          borderRadius: 10, textAlign: 'center',
          fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 14,
          transition: 'all 0.2s', textDecoration: 'none'
        }}
        onMouseEnter={function(e) {
          if (!popular) { e.currentTarget.style.borderColor = '#a3e635'; e.currentTarget.style.color = '#a3e635' }
          else { e.currentTarget.style.background = '#84cc16' }
        }}
        onMouseLeave={function(e) {
          if (!popular) { e.currentTarget.style.borderColor = '#2e2e35'; e.currentTarget.style.color = '#f2f2f2' }
          else { e.currentTarget.style.background = '#a3e635' }
        }}
      >
        Get {name} →
      </a>
    </div>
  )
}

export default function Landing() {
  var commentList = [
    'Amazing content! 🔥', 'Love this vibe ✨', 'Absolutely stunning!',
    'This is so good! 💯', 'Keep it up! 👏', 'Wow, incredible! 😍',
    'So inspiring ❤️', 'Best post today! 🚀'
  ]
  const [commentIdx, setCommentIdx] = useState(0)

  useEffect(function() {
    var t = setInterval(function() {
      setCommentIdx(function(i) { return (i + 1) % commentList.length })
    }, 2000)
    return function() { clearInterval(t) }
  }, [])

  return (
    <div>
      <Navbar />

      {/* HERO */}
      <section style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '120px 24px 80px', textAlign: 'center', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', inset: 0, zIndex: 0,
          backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(163,230,53,0.08) 0%, transparent 60%), linear-gradient(rgba(163,230,53,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(163,230,53,0.03) 1px, transparent 1px)',
          backgroundSize: 'cover, 60px 60px, 60px 60px',
        }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 800, margin: '0 auto' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(163,230,53,0.08)', border: '1px solid rgba(163,230,53,0.2)',
            borderRadius: 100, padding: '6px 16px', marginBottom: 32
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#a3e635', animation: 'pulse 2s infinite' }} />
            <span style={{ color: '#a3e635', fontSize: 12, fontWeight: 500 }}>Now with Apify-powered commenting</span>
          </div>

          <h1 style={{
            fontSize: 'clamp(48px, 8vw, 96px)',
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontWeight: 900, marginBottom: 24, lineHeight: 1.05,
            overflow: 'visible', paddingBottom: 8
          }}>
            Automate your<br />
            <span className="gradient-text">Instagram growth</span>
          </h1>

          <p style={{ fontSize: 18, color: '#8a8a99', maxWidth: 520, margin: '0 auto 40px', lineHeight: 1.7 }}>
            Post rotating comments on hundreds of Instagram posts automatically. Grow your reach while you sleep.
          </p>

          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 12,
            background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 12,
            padding: '14px 20px', marginBottom: 40
          }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#a3e635', animation: 'pulse 1.5s infinite' }} />
            <span style={{ color: '#5a5a66', fontSize: 13 }}>Posting:</span>
            <span style={{ color: '#f2f2f2', fontSize: 13, fontWeight: 500 }} key={commentIdx}>
              "{commentList[commentIdx]}"
            </span>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#pricing" style={{
              background: '#a3e635', color: '#080808', padding: '14px 32px',
              borderRadius: 10, fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 15,
              transition: 'all 0.2s', display: 'inline-block', textDecoration: 'none'
            }}
              onMouseEnter={function(e) { e.currentTarget.style.background = '#84cc16'; e.currentTarget.style.transform = 'translateY(-2px)' }}
              onMouseLeave={function(e) { e.currentTarget.style.background = '#a3e635'; e.currentTarget.style.transform = 'none' }}
            >Start for $9 →</a>
            <Link to="/dashboard" style={{
              color: '#8a8a99', padding: '14px 32px', border: '1px solid #1f1f24',
              borderRadius: 10, fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 15,
              transition: 'all 0.2s', display: 'inline-block', textDecoration: 'none'
            }}
              onMouseEnter={function(e) { e.currentTarget.style.borderColor = '#2e2e35'; e.currentTarget.style.color = '#f2f2f2' }}
              onMouseLeave={function(e) { e.currentTarget.style.borderColor = '#1f1f24'; e.currentTarget.style.color = '#8a8a99' }}
            >Check balance</Link>
          </div>
        </div>
      </section>

      {/* STATS MARQUEE */}
      <div style={{ borderTop: '1px solid #1f1f24', borderBottom: '1px solid #1f1f24', padding: '20px 0', overflow: 'hidden', background: '#0a0a0a' }}>
        <div style={{ display: 'flex', gap: 80, animation: 'marquee 20s linear infinite', whiteSpace: 'nowrap' }}>
          {[0, 1].map(function(outer) {
            return (
              <div key={outer} style={{ display: 'flex', gap: 80, flexShrink: 0 }}>
                {[
                  ['2.4M+', 'Comments Posted'],
                  ['98.7%', 'Success Rate'],
                  ['12K+', 'Active Users'],
                  ['< 1s', 'Per Comment'],
                  ['24/7', 'Always Running'],
                  ['100%', 'Safe & Secure'],
                ].map(function(item) {
                  return (
                    <div key={item[1]} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 900, fontSize: 20, color: '#a3e635' }}>{item[0]}</span>
                      <span style={{ color: '#5a5a66', fontSize: 13 }}>{item[1]}</span>
                      <span style={{ color: '#1f1f24' }}>·</span>
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>

      {/* FEATURES */}
      <section id="features" style={{ padding: '100px 48px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <div style={{ color: '#a3e635', fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 16 }}>Features</div>
          <h2 style={{ fontSize: 'clamp(32px, 5vw, 52px)', marginBottom: 16 }}>Everything you need to<br />grow on Instagram</h2>
          <p style={{ color: '#8a8a99', fontSize: 15, maxWidth: 460, margin: '0 auto' }}>Built for creators, agencies, and brands who want real engagement at scale.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
          {[
            { icon: '⚡', title: 'Lightning Fast', desc: 'Posts comments in under a second per post. Process hundreds of posts in minutes with smart rate limiting.' },
            { icon: '🔄', title: 'Rotating Comments', desc: 'Add dozens of comment variants. InstaBot rotates them automatically so they never look spammy.' },
            { icon: '🎯', title: 'Precise Targeting', desc: 'Add any post or reel to your queue via URL, right-click, or from your Instagram feed.' },
            { icon: '🛡️', title: 'Safe & Undetected', desc: "Human-like delays and jitter between comments. Uses Instagram's official mobile API." },
            { icon: '📊', title: 'Full Analytics', desc: 'Track every comment — success, failures, timestamps. Export to CSV anytime.' },
            { icon: '⏰', title: 'Smart Scheduling', desc: 'Schedule runs at specific times every day. Set it once, let it run forever.' },
          ].map(function(f, i) {
            return (
              <div key={i} style={{ padding: '28px', borderRadius: 14, border: '1px solid #1f1f24', background: '#0e0e0e', transition: 'all 0.3s ease' }}
                onMouseEnter={function(e) { e.currentTarget.style.borderColor = '#2e2e35'; e.currentTarget.style.background = '#121214'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={function(e) { e.currentTarget.style.borderColor = '#1f1f24'; e.currentTarget.style.background = '#0e0e0e'; e.currentTarget.style.transform = 'none' }}
              >
                <div style={{ fontSize: 28, marginBottom: 14 }}>{f.icon}</div>
                <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 17, marginBottom: 10 }}>{f.title}</div>
                <div style={{ color: '#8a8a99', fontSize: 13, lineHeight: 1.7 }}>{f.desc}</div>
              </div>
            )
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" style={{ padding: '100px 48px', background: '#0a0a0a', borderTop: '1px solid #1f1f24', borderBottom: '1px solid #1f1f24' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div style={{ color: '#a3e635', fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 16 }}>How it works</div>
            <h2 style={{ fontSize: 'clamp(32px, 5vw, 52px)' }}>Up and running in<br />3 simple steps</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 32 }}>
            {[
              { step: '01', title: 'Install the Extension', desc: 'Download InstaBot from our website and add it to Chrome. Takes under a minute.' },
              { step: '02', title: 'Add Posts & Comments', desc: "Browse Instagram, add posts to your queue. Write your comment variants — we'll rotate them." },
              { step: '03', title: 'Hit Run & Relax', desc: 'Click Run and watch comments get posted automatically. Check your History tab for results.' },
            ].map(function(s, i) {
              return (
                <div key={i}>
                  <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 900, fontSize: 72, color: '#1f1f24', marginBottom: -16, lineHeight: 1 }}>{s.step}</div>
                  <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 20, marginBottom: 12 }}>{s.title}</div>
                  <div style={{ color: '#8a8a99', fontSize: 13, lineHeight: 1.8 }}>{s.desc}</div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" style={{ padding: '100px 48px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <div style={{ color: '#a3e635', fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 16 }}>Pricing</div>
          <h2 style={{ fontSize: 'clamp(32px, 5vw, 52px)', marginBottom: 16 }}>Simple, one-time pricing</h2>
          <p style={{ color: '#8a8a99', fontSize: 15 }}>Buy credits once, use them whenever. No subscriptions, no surprises.</p>
        </div>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
          <PricingCard name="Starter" price={9} comments={650} features={['650 comments', 'All features included', 'History & analytics', 'Email support', '~$0.014 per comment']} />
          <PricingCard name="Growth" price={39} comments={3000} popular={true} features={['3,000 comments', 'All features included', 'History & analytics', 'Priority support', '~$0.013 per comment']} />
          <PricingCard name="Pro" price={99} comments={10000} features={['10,000 comments', 'All features included', 'History & analytics', 'Dedicated support', '~$0.010 per comment']} />
        </div>
        <p style={{ textAlign: 'center', color: '#5a5a66', fontSize: 12, marginTop: 32 }}>
          After purchase you will receive a license key via email. Paste it in the extension Settings tab.
        </p>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ padding: '100px 48px', background: '#0a0a0a', borderTop: '1px solid #1f1f24' }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div style={{ color: '#a3e635', fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 16 }}>FAQ</div>
            <h2 style={{ fontSize: 'clamp(32px, 5vw, 52px)' }}>Got questions?</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { q: 'Is InstaBot safe to use?', a: "InstaBot uses Instagram's official mobile API with human-like delays between actions. We recommend keeping delay at 15+ seconds between comments to stay safe. Use responsibly." },
              { q: 'How do credits work?', a: '1 credit = 1 successfully posted comment. Credits never expire. You only pay once and use them whenever you want.' },
              { q: 'What happens when I run out of credits?', a: 'The extension will notify you when your balance is low. You can purchase more credits anytime from this page.' },
              { q: 'Do I need to keep Chrome open while running?', a: 'Yes, the extension runs in your Chrome browser. Keep the Instagram tab open for best results. You can schedule runs for convenient times.' },
              { q: 'Can I use this on multiple Instagram accounts?', a: 'Each license key is tied to one Instagram session. For multiple accounts, purchase separate credit packages.' },
              { q: 'How do I get my license key after purchase?', a: "After payment, your license key is automatically created and sent to your email within minutes." },
            ].map(function(item, i) { return <FAQItem key={i} q={item.q} a={item.a} /> })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '100px 48px', textAlign: 'center' }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <h2 style={{ fontSize: 'clamp(36px, 6vw, 64px)', marginBottom: 20 }}>
            Ready to grow<br /><span className="gradient-text">on autopilot?</span>
          </h2>
          <p style={{ color: '#8a8a99', fontSize: 15, marginBottom: 40, lineHeight: 1.7 }}>
            Join thousands of creators using InstaBot to grow their Instagram presence automatically.
          </p>
          <a href="#pricing" style={{
            background: '#a3e635', color: '#080808', padding: '16px 40px',
            borderRadius: 12, fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 16,
            display: 'inline-block', transition: 'all 0.2s', textDecoration: 'none'
          }}
            onMouseEnter={function(e) { e.currentTarget.style.background = '#84cc16'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 20px 60px rgba(163,230,53,0.25)' }}
            onMouseLeave={function(e) { e.currentTarget.style.background = '#a3e635'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
          >Get started today →</a>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid #1f1f24', background: '#080808' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '64px 48px 32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 48, marginBottom: 56 }}>
            <div style={{ maxWidth: 280 }}>
              <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 22, marginBottom: 14 }}>
                insta<span style={{ color: '#5a5a66' }}>bot</span>
              </div>
              <p style={{ color: '#5a5a66', fontSize: 13, lineHeight: 1.8, marginBottom: 20 }}>
                Automate your Instagram growth with rotating comments. Built for creators, agencies, and brands.
              </p>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(163,230,53,0.08)', border: '1px solid rgba(163,230,53,0.15)', borderRadius: 100, padding: '6px 14px' }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#a3e635', animation: 'pulse 2s infinite' }} />
                <span style={{ color: '#a3e635', fontSize: 11, fontWeight: 500 }}>Service operational</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 64, flexWrap: 'wrap' }}>
              <div>
                <div style={{ color: '#f2f2f2', fontSize: 12, fontWeight: 700, fontFamily: 'Plus Jakarta Sans, sans-serif', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 20 }}>Product</div>
                {[['#features', 'Features'], ['#pricing', 'Pricing'], ['#how-it-works', 'How it works'], ['#faq', 'FAQ']].map(function(item) {
                  return (
                    <a key={item[1]} href={item[0]} style={{ display: 'block', color: '#5a5a66', fontSize: 13, marginBottom: 12, transition: 'color 0.2s', textDecoration: 'none' }}
                      onMouseEnter={function(e) { e.target.style.color = '#f2f2f2' }}
                      onMouseLeave={function(e) { e.target.style.color = '#5a5a66' }}
                    >{item[1]}</a>
                  )
                })}
              </div>
              <div>
                <div style={{ color: '#f2f2f2', fontSize: 12, fontWeight: 700, fontFamily: 'Plus Jakarta Sans, sans-serif', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 20 }}>Account</div>
                {[['/dashboard', 'My dashboard'], ['#pricing', 'Buy credits']].map(function(item) {
                  return (
                    <a key={item[1]} href={item[0]} style={{ display: 'block', color: '#5a5a66', fontSize: 13, marginBottom: 12, transition: 'color 0.2s', textDecoration: 'none' }}
                      onMouseEnter={function(e) { e.target.style.color = '#f2f2f2' }}
                      onMouseLeave={function(e) { e.target.style.color = '#5a5a66' }}
                    >{item[1]}</a>
                  )
                })}
              </div>
              <div>
                <div style={{ color: '#f2f2f2', fontSize: 12, fontWeight: 700, fontFamily: 'Plus Jakarta Sans, sans-serif', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 20 }}>Support</div>
                {[['mailto:contact@instabot.com', 'Contact us'], ['mailto:contact@instabot.com', 'Report an issue'], ['#faq', 'Help & FAQ']].map(function(item) {
                  return (
                    <a key={item[1]} href={item[0]} style={{ display: 'block', color: '#5a5a66', fontSize: 13, marginBottom: 12, transition: 'color 0.2s', textDecoration: 'none' }}
                      onMouseEnter={function(e) { e.target.style.color = '#f2f2f2' }}
                      onMouseLeave={function(e) { e.target.style.color = '#5a5a66' }}
                    >{item[1]}</a>
                  )
                })}
              </div>
            </div>
          </div>
          <div style={{ height: 1, background: '#1f1f24', marginBottom: 28 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
            <span style={{ color: '#2e2e35', fontSize: 12 }}>© 2026 InstaBot. All rights reserved.</span>
            <div style={{ display: 'flex', gap: 24 }}>
              <a href="#" style={{ color: '#2e2e35', fontSize: 12, transition: 'color 0.2s', textDecoration: 'none' }}
                onMouseEnter={function(e) { e.target.style.color = '#5a5a66' }}
                onMouseLeave={function(e) { e.target.style.color = '#2e2e35' }}
              >Privacy Policy</a>
              <a href="#" style={{ color: '#2e2e35', fontSize: 12, transition: 'color 0.2s', textDecoration: 'none' }}
                onMouseEnter={function(e) { e.target.style.color = '#5a5a66' }}
                onMouseLeave={function(e) { e.target.style.color = '#2e2e35' }}
              >Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  )
}