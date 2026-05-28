import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../useAuth.js'

function StatCard({ label, value, color = '#f2f2f2', sub }) {
  const isAccent = color !== '#f2f2f2'
  return (
    <div style={{
      background: '#0d0d0f', border: '1px solid #1a1a1e',
      borderRadius: 16, padding: '22px 24px', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 1,
        background: `linear-gradient(90deg, transparent, ${color}${isAccent ? '66' : '18'}, transparent)`,
      }} />
      <div style={{ color: '#6a6a77', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>{label}</div>
      <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 28, color, letterSpacing: '-0.03em', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ color: '#6a6a77', fontSize: 11, marginTop: 8, fontFamily: 'Inter, sans-serif' }}>{sub}</div>}
    </div>
  )
}

function CreditsDisplay({ used, total }) {
  const remaining = total - used
  const pct       = total > 0 ? Math.max(remaining / total, 0) : 0
  const color     = remaining > total * 0.3 ? '#a3e635' : remaining > total * 0.1 ? '#fbbf24' : '#f87171'
  const cRgb      = remaining > total * 0.3 ? '163,230,53' : remaining > total * 0.1 ? '251,191,36' : '248,113,113'

  return (
    <div style={{ background: '#0d0d0f', border: '1px solid #1a1a1e', borderRadius: 16, padding: '32px 36px', marginBottom: 20, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(90deg, transparent, rgba(${cRgb},0.5), transparent)` }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20, marginBottom: 28 }}>
        <div>
          <div style={{ color: '#6a6a77', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>Credits Remaining</div>
          <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 56, color, letterSpacing: '-0.04em', lineHeight: 1, marginBottom: 8 }}>{remaining.toLocaleString()}</div>
          <div style={{ color: '#6a6a77', fontSize: 12, fontFamily: 'Inter, sans-serif' }}>{used.toLocaleString()} used · {total.toLocaleString()} total</div>
        </div>
        <div style={{ background: `rgba(${cRgb},0.07)`, border: `1px solid rgba(${cRgb},0.16)`, borderRadius: 14, padding: '16px 22px', textAlign: 'center', minWidth: 110 }}>
          <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 28, color, letterSpacing: '-0.03em', lineHeight: 1, marginBottom: 5 }}>{Math.round(pct * 100)}%</div>
          <div style={{ color: '#6a6a77', fontSize: 10, fontFamily: 'Inter, sans-serif', letterSpacing: '0.06em', textTransform: 'uppercase' }}>remaining</div>
        </div>
      </div>

      <div style={{ background: '#111116', borderRadius: 100, height: 5, overflow: 'hidden', marginBottom: 8 }}>
        <div style={{ height: '100%', width: `${pct * 100}%`, background: `linear-gradient(90deg, ${color}55, ${color})`, borderRadius: 100, transition: 'width 0.9s cubic-bezier(0.22,1,0.36,1)' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ color: '#5a5a66', fontSize: 11, fontFamily: 'Inter, sans-serif' }}>0</span>
        <span style={{ color: '#5a5a66', fontSize: 11, fontFamily: 'Inter, sans-serif' }}>{total.toLocaleString()} total</span>
      </div>

      {remaining < 100 && (
        <a href="/#pricing" onClick={e => { e.preventDefault(); window.location.href = '/#pricing' }} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 22, padding: '10px 22px', background: '#a3e635', color: '#080808', borderRadius: 9, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 13, textDecoration: 'none', transition: 'background 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#84cc16' }}
          onMouseLeave={e => { e.currentTarget.style.background = '#a3e635' }}
        >Buy more credits →</a>
      )}
    </div>
  )
}

function CopyKey({ licenseKey }) {
  const [copied, setCopied] = useState(false)

  function copy() {
    navigator.clipboard.writeText(licenseKey).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div style={{ background: '#0d0d0f', border: '1px solid #1a1a1e', borderRadius: 16, padding: '26px 28px', marginBottom: 20, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(163,230,53,0.3), transparent)' }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ color: '#6a6a77', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>License Key</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#a3e635', boxShadow: '0 0 7px rgba(163,230,53,0.8)', animation: 'pulse 2s infinite' }} />
          <span style={{ color: '#a3e635', fontSize: 10, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, letterSpacing: '0.08em' }}>ACTIVE</span>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{
          flex: 1, background: '#111116', border: '1px solid #222228', borderRadius: 10,
          padding: '13px 18px', fontFamily: 'JetBrains Mono, monospace', fontSize: 15,
          letterSpacing: '0.12em', color: '#a3e635', fontWeight: 400, minWidth: 0,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{licenseKey}</div>
        <button onClick={copy} style={{
          background: copied ? 'rgba(163,230,53,0.08)' : '#161618',
          border: '1px solid ' + (copied ? 'rgba(163,230,53,0.28)' : '#222228'),
          color: copied ? '#a3e635' : '#8a8a99',
          padding: '13px 22px', borderRadius: 10, cursor: 'pointer',
          fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: 13,
          transition: 'all 0.2s', whiteSpace: 'nowrap', flexShrink: 0,
        }}>
          {copied ? '✓ Copied' : 'Copy Key'}
        </button>
      </div>
      <div style={{ color: '#6a6a77', fontSize: 11, marginTop: 11, fontFamily: 'Inter, sans-serif' }}>
        Paste this in the extension Settings tab to activate your credits
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [data, setData]       = useState(null)
  const [usage, setUsage]     = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [noPlan, setNoPlan]   = useState(false)

  useEffect(() => {
    if (!authLoading && !user) navigate('/login')
  }, [user, authLoading, navigate])

  useEffect(() => {
    if (user?.email) loadData(user.email)
  }, [user])

  async function loadData(email) {
    setLoading(true); setError(''); setNoPlan(false)
    try {
      const res  = await fetch('/api/license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      const data = await res.json()
      if (!data.found) { setNoPlan(true); setData(null); setLoading(false); return }
      setData(data.license)
      setUsage(data.usage || [])
    } catch { setError('Connection failed. Try again.') }
    finally   { setLoading(false) }
  }

  function fmt(ts) {
    if (!ts) return '—'
    return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  if (authLoading) return (
    <div style={{ minHeight: '100vh', background: '#080808', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 32, height: 32, border: '3px solid #1a1a1e', borderTopColor: '#a3e635', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  )

  if (!user) return null

  return (
    <div style={{ minHeight: '100vh', background: '#080808' }}>
      <Navbar />

      {/* Page-level top glow */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '55vh', background: 'radial-gradient(ellipse 55% 45% at 50% -5%, rgba(163,230,53,0.05) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '100px 24px 80px', position: 'relative', zIndex: 1 }}>

        {/* ── Back to home ── */}
        <Link to="/" style={{
          display: 'inline-flex', alignItems: 'center', gap: 7,
          color: '#6a6a77', fontSize: 13, textDecoration: 'none',
          fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500,
          marginBottom: 24, transition: 'color 0.2s',
        }}
          onMouseEnter={e => { e.currentTarget.style.color = '#f2f2f2' }}
          onMouseLeave={e => { e.currentTarget.style.color = '#3a3a44' }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back to Home
        </Link>

        {/* ── Welcome banner ── */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(163,230,53,0.07) 0%, rgba(163,230,53,0.02) 60%, transparent 100%)',
          border: '1px solid rgba(163,230,53,0.11)', borderRadius: 18,
          padding: '22px 28px', marginBottom: 28,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {user.avatar
              ? <img src={user.avatar} alt="" style={{ width: 46, height: 46, borderRadius: '50%', border: '2px solid rgba(163,230,53,0.22)' }} />
              : <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'linear-gradient(135deg, #a3e635, #4ade80)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#080808', fontFamily: 'Space Grotesk, sans-serif', fontSize: 19, flexShrink: 0 }}>{(user.name || user.email || '?')[0].toUpperCase()}</div>
            }
            <div>
              <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 17, marginBottom: 3, letterSpacing: '-0.01em' }}>
                Welcome back, {user.name ? user.name.split(' ')[0] : 'there'}
              </div>
              <div style={{ color: '#5a5a66', fontSize: 13, fontFamily: 'Inter, sans-serif' }}>{user.email}</div>
            </div>
          </div>
          <button onClick={() => loadData(user.email)} style={{
            background: 'transparent', border: '1px solid rgba(255,255,255,0.07)', color: '#5a5a66',
            padding: '8px 18px', borderRadius: 9, cursor: 'pointer',
            fontFamily: 'Space Grotesk, sans-serif', fontSize: 12, fontWeight: 600, transition: 'all 0.2s',
            display: 'flex', alignItems: 'center', gap: 7,
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#3a3a44'; e.currentTarget.style.color = '#f2f2f2' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = '#5a5a66' }}
          >
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <path d="M10 6A4 4 0 0 1 2 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              <path d="M10 3v3H7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Refresh
          </button>
        </div>

        {/* ── Loading ── */}
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 0' }}>
            <div style={{ width: 32, height: 32, border: '3px solid #1a1a1e', borderTopColor: '#a3e635', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          </div>

        ) : error ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ color: '#f87171', fontSize: 15, marginBottom: 20 }}>{error}</div>
            <button onClick={() => loadData(user.email)} style={{ background: '#a3e635', color: '#080808', border: 'none', padding: '10px 24px', borderRadius: 8, cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>Retry</button>
          </div>

        ) : noPlan ? (
          <div style={{ background: '#0d0d0f', border: '1px solid #1a1a1e', borderRadius: 20, padding: '64px 40px', textAlign: 'center', maxWidth: 460, margin: '0 auto' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(163,230,53,0.07)', border: '1px solid rgba(163,230,53,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 24px' }}>🚀</div>
            <h3 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 24, marginBottom: 14, letterSpacing: '-0.02em' }}>No active plan</h3>
            <p style={{ color: '#5a5a66', fontSize: 14, lineHeight: 1.85, marginBottom: 32 }}>
              Purchase a plan to get your license key and start automating your Instagram growth.
            </p>
            <a href="/#pricing" onClick={e => { e.preventDefault(); window.location.href = '/#pricing' }} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#a3e635', color: '#080808', padding: '13px 32px', borderRadius: 10, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 15, textDecoration: 'none', transition: 'background 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#84cc16' }}
              onMouseLeave={e => { e.currentTarget.style.background = '#a3e635' }}
            >View Plans →</a>
          </div>

        ) : data && (
          <>
            {/* ── Page header ── */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, flexWrap: 'wrap', gap: 10 }}>
              <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: '-0.03em' }}>Dashboard</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#a3e635', boxShadow: '0 0 8px rgba(163,230,53,0.9)', animation: 'pulse 2s infinite' }} />
                <span style={{ background: 'rgba(163,230,53,0.07)', border: '1px solid rgba(163,230,53,0.14)', borderRadius: 100, padding: '5px 16px', fontSize: 11, color: '#a3e635', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>
                  {data.plan} Plan
                </span>
              </div>
            </div>

            {/* ── Key + Credits ── */}
            <CopyKey licenseKey={data.license_key} />

            {/* ── Buy more credits ── */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
              <a href="/#pricing" onClick={e => { e.preventDefault(); window.location.href = '/#pricing' }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 22px', background: 'transparent', border: '1px solid rgba(163,230,53,0.3)', color: '#a3e635', borderRadius: 10, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 13, textDecoration: 'none', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(163,230,53,0.08)'; e.currentTarget.style.borderColor = 'rgba(163,230,53,0.6)' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(163,230,53,0.3)' }}
              >+ Buy more credits</a>
            </div>

            <CreditsDisplay used={data.credits_used} total={data.credits_total} />

            {/* ── Stat cards ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 22 }}>
              <StatCard label="Comments Posted" value={(data.success_count   || 0).toLocaleString()} color="#a3e635" />
              <StatCard label="Credits Used"    value={(data.credits_used    || 0).toLocaleString()} />
              <StatCard label="Credits Left"    value={(data.credits_remaining || 0).toLocaleString()} color={data.credits_remaining < 50 ? '#f87171' : '#f2f2f2'} />
              <StatCard label="Last Active"     value={data.last_used ? fmt(data.last_used).split(',')[0] : 'Never'} />
            </div>

            {/* ── Low credits warning ── */}
            {data.credits_remaining < 100 && (
              <div style={{ background: 'rgba(251,191,36,0.04)', border: '1px solid rgba(251,191,36,0.13)', borderRadius: 12, padding: '14px 22px', marginBottom: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <span style={{ color: '#fbbf24', fontSize: 13, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600 }}>⚠️ {data.credits_remaining} credits remaining</span>
                <a href="/#pricing" onClick={e => { e.preventDefault(); window.location.href = '/#pricing' }} style={{ background: '#fbbf24', color: '#080808', padding: '8px 20px', borderRadius: 8, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 13, textDecoration: 'none', transition: 'background 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#f59e0b' }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#fbbf24' }}
                >Top up</a>
              </div>
            )}

            {/* ── Activity table ── */}
            <div style={{ background: '#0d0d0f', border: '1px solid #1a1a1e', borderRadius: 16, overflow: 'hidden' }}>
              <div style={{ padding: '18px 24px', borderBottom: '1px solid #111116', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 15 }}>Recent Activity</div>
                <span style={{ background: '#111116', border: '1px solid #1f1f24', borderRadius: 100, padding: '3px 12px', color: '#6a6a77', fontSize: 11, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600 }}>{usage.length} records</span>
              </div>

              {usage.length === 0 ? (
                <div style={{ padding: '52px 24px', textAlign: 'center' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#111116', border: '1px solid #1f1f24', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, margin: '0 auto 16px' }}>📭</div>
                  <div style={{ color: '#6a6a77', fontSize: 13, fontFamily: 'Inter, sans-serif', lineHeight: 1.75 }}>No activity yet.<br />Install the extension and start commenting!</div>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        {['Time', 'Post', 'Comment', 'Status'].map(h => (
                          <th key={h} style={{ padding: '11px 20px', textAlign: 'left', color: '#6a6a77', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', borderBottom: '1px solid #111116', background: '#090909' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {usage.map((row, i) => (
                        <tr key={i} style={{ transition: 'background 0.12s' }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#0f0f12' }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
                        >
                          <td style={{ padding: '12px 20px', color: '#6a6a77', fontSize: 12, whiteSpace: 'nowrap', fontFamily: 'Inter, sans-serif', borderBottom: '1px solid #0d0d0f' }}>{fmt(row.created_at)}</td>
                          <td style={{ padding: '12px 20px', fontSize: 12, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', borderBottom: '1px solid #0d0d0f' }}>
                            <a href={row.post_url} target="_blank" rel="noreferrer" style={{ color: '#60a5fa', textDecoration: 'none', fontFamily: 'Inter, sans-serif' }}>
                              {(row.post_url || '').replace('https://www.instagram.com/', '').replace(/\/$/, '')}
                            </a>
                          </td>
                          <td style={{ padding: '12px 20px', color: '#5a5a66', fontSize: 12, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'Inter, sans-serif', borderBottom: '1px solid #0d0d0f' }}>"{row.comment}"</td>
                          <td style={{ padding: '12px 20px', borderBottom: '1px solid #0d0d0f' }}>
                            <span style={{
                              background: row.status === 'success' ? 'rgba(163,230,53,0.07)' : 'rgba(248,113,113,0.07)',
                              color: row.status === 'success' ? '#a3e635' : '#f87171',
                              border: '1px solid ' + (row.status === 'success' ? 'rgba(163,230,53,0.18)' : 'rgba(248,113,113,0.18)'),
                              padding: '3px 10px', borderRadius: 6, fontSize: 11,
                              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, letterSpacing: '0.03em',
                            }}>{row.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
