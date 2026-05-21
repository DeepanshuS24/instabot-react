import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../useAuth.js'
import { sbGet } from '../supabase.js'

function StatCard({ label, value, color }) {
  return (
    <div style={{ background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 14, padding: '24px' }}>
      <div style={{ color: '#5a5a66', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>{label}</div>
      <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 32, color: color || '#f2f2f2' }}>{value}</div>
    </div>
  )
}

function CreditRing({ used, total }) {
  const remaining = total - used
  const pct = total > 0 ? (remaining / total) : 0
  const color = remaining > total * 0.3 ? '#a3e635' : remaining > total * 0.1 ? '#fbbf24' : '#f87171'
  const r = 54, cx = 64, cy = 64
  const circumference = 2 * Math.PI * r
  const dash = pct * circumference

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', width: 128, height: 128, flexShrink: 0 }}>
        <svg width="128" height="128" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1f1f24" strokeWidth="8" />
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="8"
            strokeDasharray={`${dash} ${circumference}`} strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 20, color }}>{remaining.toLocaleString()}</div>
          <div style={{ color: '#5a5a66', fontSize: 10 }}>left</div>
        </div>
      </div>
      <div>
        <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 28, marginBottom: 6 }}>{remaining.toLocaleString()} credits</div>
        <div style={{ color: '#8a8a99', fontSize: 13, marginBottom: 16 }}>{used.toLocaleString()} used of {total.toLocaleString()} total</div>
        <div style={{ width: 200, height: 4, background: '#1f1f24', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct * 100}%`, background: color, borderRadius: 2 }} />
        </div>
        {remaining < 100 && (
          <a href="/#pricing" style={{ display: 'inline-block', marginTop: 16, padding: '8px 18px', background: '#a3e635', color: '#080808', borderRadius: 8, fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 13, textDecoration: 'none' }}>Buy more credits</a>
        )}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [key, setKey]           = useState(() => localStorage.getItem('ib_license_key') || '')
  const [inputKey, setInputKey] = useState('')
  const [data, setData]         = useState(null)
  const [usage, setUsage]       = useState([])
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  useEffect(() => {
    if (!authLoading && !user) navigate('/login')
  }, [user, authLoading, navigate])

  useEffect(() => {
    if (key) loadData(key)
  }, [key])

  async function loadData(k) {
    setLoading(true); setError('')
    try {
      const clean = k.trim().toUpperCase()
      const rows = await sbGet('license_keys', {
        'license_key': `eq.${clean}`,
        'select': 'license_key,email,plan,credits_remaining,credits_total,credits_used,success_count,last_used,revoked'
      })
      if (!rows || rows.length === 0) { setError('License key not found.'); setData(null); return }
      if (rows[0].revoked) { setError('This key has been revoked.'); setData(null); return }
      setData(rows[0])
      const u = await sbGet('usage_log', {
        'license_key': `eq.${clean}`, 'order': 'created_at.desc',
        'limit': '50', 'select': 'created_at,post_url,comment,status'
      })
      setUsage(u || [])
    } catch { setError('Connection failed.') }
    finally { setLoading(false) }
  }

  function handleSubmit() {
    const k = inputKey.trim().toUpperCase()
    if (!k.startsWith('IBK-') || k.length < 10) { setError('Invalid key. Should start with IBK-'); return }
    setError('')
    localStorage.setItem('ib_license_key', k)
    setKey(k)
  }

  function formatDate(ts) {
    if (!ts) return '—'
    return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  if (authLoading) return (
    <div style={{ minHeight: '100vh', background: '#080808', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 32, height: 32, border: '3px solid #1f1f24', borderTopColor: '#a3e635', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  )

  if (!user) return null

  return (
    <div style={{ minHeight: '100vh', background: '#080808' }}>
      <Navbar />
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '100px 24px 80px' }}>

        {/* Welcome */}
        <div style={{ background: 'rgba(163,230,53,0.05)', border: '1px solid rgba(163,230,53,0.12)', borderRadius: 14, padding: '20px 24px', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 14 }}>
          {user.avatar
            ? <img src={user.avatar} alt="" style={{ width: 42, height: 42, borderRadius: '50%', border: '2px solid #2e2e35' }} />
            : <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#a3e635', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#080808', fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 18 }}>{(user.name || user.email || '?')[0].toUpperCase()}</div>
          }
          <div>
            <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 18 }}>Welcome back, {user.name?.split(' ')[0] || 'there'} 👋</div>
            <div style={{ color: '#8a8a99', fontSize: 13, marginTop: 2 }}>{user.email}</div>
          </div>
        </div>

        {!key ? (
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            {/* Enter key */}
            <div style={{ flex: 1, minWidth: 260, background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 16, padding: '32px' }}>
              <div style={{ fontSize: 32, marginBottom: 16 }}>🔑</div>
              <h3 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 20, marginBottom: 10 }}>Enter your license key</h3>
              <p style={{ color: '#8a8a99', fontSize: 13, lineHeight: 1.7, marginBottom: 20 }}>Paste the license key from your purchase email.</p>
              <input
                placeholder="IBK-XXXX-XXXX-XXXX"
                value={inputKey}
                onChange={e => {
                  const val = e.target.value.toUpperCase().trim()
                  setInputKey(val)
                }}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                style={{ width: '100%', background: '#161618', border: '1px solid #2e2e35', borderRadius: 10, color: '#f2f2f2', padding: '12px 14px', fontSize: 14, letterSpacing: '0.1em', textAlign: 'center', marginBottom: 12, fontFamily: 'DM Mono, monospace' }}
              />
              {error && <div style={{ color: '#f87171', fontSize: 12, marginBottom: 12 }}>{error}</div>}
              <button onClick={handleSubmit} style={{ width: '100%', background: '#a3e635', color: '#080808', padding: '12px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 14, cursor: 'pointer', border: 'none' }}>Activate Key</button>
            </div>

            {/* No key yet */}
            <div style={{ flex: 1, minWidth: 260, background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 16, padding: '32px' }}>
              <div style={{ fontSize: 32, marginBottom: 16 }}>🚀</div>
              <h3 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 20, marginBottom: 10 }}>Don't have a key yet?</h3>
              <p style={{ color: '#8a8a99', fontSize: 13, lineHeight: 1.7, marginBottom: 20 }}>Purchase a plan to get your license key. After payment, you will receive your key via email.</p>
              <a href="/#pricing" style={{ display: 'block', border: '1px solid #2e2e35', color: '#f2f2f2', padding: '12px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 14, textAlign: 'center', transition: 'all 0.2s', textDecoration: 'none' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#a3e635'; e.currentTarget.style.color = '#a3e635' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#2e2e35'; e.currentTarget.style.color = '#f2f2f2' }}
              >View pricing</a>
            </div>
          </div>

        ) : loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 0' }}>
            <div style={{ width: 32, height: 32, border: '3px solid #1f1f24', borderTopColor: '#a3e635', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          </div>

        ) : error ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ color: '#f87171', fontSize: 15, marginBottom: 20 }}>{error}</div>
            <button onClick={() => { setKey(''); localStorage.removeItem('ib_license_key'); setError('') }} style={{ background: 'transparent', border: '1px solid #2e2e35', color: '#8a8a99', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontFamily: 'DM Mono, monospace' }}>Try another key</button>
          </div>

        ) : data && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h1 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 28, marginBottom: 4 }}>Your Dashboard</h1>
                <div style={{ color: '#5a5a66', fontSize: 12, fontFamily: 'DM Mono, monospace' }}>{data.license_key}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 8, padding: '5px 12px', fontSize: 11, color: '#8a8a99', textTransform: 'uppercase' }}>{data.plan}</span>
                <button onClick={() => { setKey(''); localStorage.removeItem('ib_license_key') }} style={{ background: 'transparent', border: '1px solid #1f1f24', color: '#5a5a66', padding: '5px 12px', borderRadius: 8, fontSize: 11, cursor: 'pointer', fontFamily: 'DM Mono, monospace' }}>Change key</button>
              </div>
            </div>

            <div style={{ background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 16, padding: '32px', marginBottom: 20 }}>
              <CreditRing used={data.credits_used} total={data.credits_total} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }}>
              <StatCard label="Comments Posted" value={data.success_count?.toLocaleString() || '0'} color="#a3e635" />
              <StatCard label="Credits Used" value={data.credits_used?.toLocaleString() || '0'} />
              <StatCard label="Credits Left" value={data.credits_remaining?.toLocaleString() || '0'} color={data.credits_remaining < 50 ? '#f87171' : '#f2f2f2'} />
              <StatCard label="Last Used" value={data.last_used ? formatDate(data.last_used).split(',')[0] : '—'} />
            </div>

            <div style={{ background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 16, overflow: 'hidden' }}>
              <div style={{ padding: '18px 24px', borderBottom: '1px solid #1f1f24', display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 15 }}>Recent Activity</div>
                <span style={{ color: '#5a5a66', fontSize: 12 }}>{usage.length} records</span>
              </div>
              {usage.length === 0 ? (
                <div style={{ padding: '48px', textAlign: 'center', color: '#5a5a66', fontSize: 13 }}>No activity yet. Start using the extension!</div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #1f1f24' }}>
                        {['Time', 'Post', 'Comment', 'Status'].map(h => (
                          <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: '#5a5a66', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {usage.map((row, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #161618' }}
                          onMouseEnter={e => e.currentTarget.style.background = '#121214'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                          <td style={{ padding: '12px 16px', color: '#5a5a66', fontSize: 12, whiteSpace: 'nowrap' }}>{formatDate(row.created_at)}</td>
                          <td style={{ padding: '12px 16px', fontSize: 12, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            <a href={row.post_url} target="_blank" rel="noreferrer" style={{ color: '#60a5fa' }}>
                              {(row.post_url || '').replace('https://www.instagram.com/', '').replace(/\/$/, '')}
                            </a>
                          </td>
                          <td style={{ padding: '12px 16px', color: '#f2f2f2', fontSize: 12, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>"{row.comment}"</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ background: row.status === 'success' ? 'rgba(163,230,53,0.1)' : 'rgba(248,113,113,0.1)', color: row.status === 'success' ? '#a3e635' : '#f87171', border: `1px solid ${row.status === 'success' ? '#2d6e11' : '#7f1d1d'}`, padding: '3px 10px', borderRadius: 6, fontSize: 11 }}>{row.status}</span>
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