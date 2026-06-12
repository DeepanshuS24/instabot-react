import React, { useState, useEffect } from 'react'
import Navbar from '../components/Navbar.jsx'

const PLAN_CREDITS = { starter: 1000, growth: 5000, pro: 10000 }

// All admin operations go through /api/admin (password verified server-side)
async function adminCall(password, action, params = {}) {
  const res = await fetch('/api/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password, action, ...params })
  })
  return res.json()
}

export default function Admin() {
  const [authed, setAuthed]     = useState(false)
  const [adminPwd, setAdminPwd] = useState('')   // never stored — used only for API calls
  const [password, setPassword] = useState('')
  const [keys, setKeys]         = useState([])
  const [usage, setUsage]       = useState([])
  const [loading, setLoading]   = useState(false)
  const [search, setSearch]     = useState('')
  const [tab, setTab]           = useState('keys')
  const [modal, setModal]       = useState(null)
  const [revokeTarget, setRevokeTarget] = useState(null)  // key pending revoke confirmation
  const [form, setForm]         = useState({ email: '', plan: 'starter', credits: '', key: '' })
  const [msg, setMsg]           = useState('')

  useEffect(() => { if (authed) loadAll() }, [authed])

  async function loadAll() {
    setLoading(true)
    try {
      const data = await adminCall(adminPwd, 'list')
      if (data.error) { setMsg('Session expired — please log in again'); setAuthed(false); return }
      setKeys(data.keys || [])
      setUsage(data.usage || [])
    } finally { setLoading(false) }
  }

  async function login() {
    const data = await adminCall(password, 'list')
    if (data.error) { setMsg('Wrong password'); return }
    setAdminPwd(password)  // keep in memory only — never in localStorage
    setPassword('')
    setKeys(data.keys || [])
    setUsage(data.usage || [])
    setAuthed(true)
  }

  async function createKey() {
    const data = await adminCall(adminPwd, 'create', {
      email: form.email, plan: form.plan, credits: form.credits, key: form.key
    })
    if (data.error) { setMsg('Error: ' + data.error); return }
    setMsg('✓ Created: ' + data.key)
    setModal(null)
    setForm({ email: '', plan: 'starter', credits: '', key: '' })
    loadAll()
  }

  async function addCredits() {
    const cur = keys.find(k => k.license_key === form.key)
    if (!cur) { setMsg('Key not found'); return }
    const add = parseInt(form.credits)
    if (!add) { setMsg('Enter amount'); return }
    const data = await adminCall(adminPwd, 'add-credits', {
      key: form.key, credits: form.credits,
      currentRemaining: cur.credits_remaining, currentTotal: cur.credits_total
    })
    if (data.error) { setMsg('Error: ' + data.error); return }
    setMsg(`✓ Added ${add} credits to ${form.key}`)
    setModal(null)
    loadAll()
  }

  async function revokeKey(key) {
    await adminCall(adminPwd, 'revoke', { key })
    setRevokeTarget(null)
    loadAll()
  }

  function exportCSV() {
    const rows = [['Key', 'Email', 'Plan', 'Credits Left', 'Credits Used', 'Comments', 'Last Used', 'Revoked']]
    keys.forEach(k => rows.push([k.license_key, k.email, k.plan, k.credits_remaining, k.credits_used, k.success_count, k.last_used || '', k.revoked]))
    const csv = rows.map(r => r.join(',')).join('\n')
    const a = document.createElement('a')
    a.href = 'data:text/csv,' + encodeURIComponent(csv)
    a.download = 'komently-keys.csv'
    a.click()
  }

  function fmt(ts) {
    if (!ts) return '—'
    return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  const filteredKeys = keys.filter(k =>
    k.license_key?.toLowerCase().includes(search.toLowerCase()) ||
    k.email?.toLowerCase().includes(search.toLowerCase())
  )

  const totalRevenue = keys.filter(k => !k.revoked).reduce((sum, k) => {
    const prices = { starter: 12, growth: 49, pro: 99 }
    return sum + (prices[k.plan] || 0)
  }, 0)

  if (!authed) return (
    <div style={{ minHeight: '100vh', background: '#080808', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 20, padding: '48px 40px', maxWidth: 400, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 20 }}>🔐</div>
        <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 26, marginBottom: 24 }}>Admin Access</h2>
        <input type="password" placeholder="Admin password" value={password}
          onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && login()}
          style={{ width: '100%', background: '#161618', border: '1px solid #2e2e35', borderRadius: 10, color: '#f2f2f2', padding: '13px 16px', fontSize: 14, marginBottom: 12 }}
        />
        {msg && <div style={{ color: '#f87171', fontSize: 12, marginBottom: 12 }}>{msg}</div>}
        <button onClick={login} style={{
          width: '100%', background: '#a3e635', color: '#080808', padding: '13px',
          borderRadius: 10, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 15, cursor: 'pointer'
        }}>Login →</button>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#080808' }}>
      <Navbar />
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '100px 24px 80px' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 32 }}>Admin Panel</h1>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setModal('create')} style={{ background: '#a3e635', color: '#080808', padding: '10px 20px', borderRadius: 8, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>+ Create Key</button>
            <button onClick={() => setModal('credits')} style={{ background: 'transparent', border: '1px solid #2e2e35', color: '#8a8a99', padding: '10px 20px', borderRadius: 8, fontFamily: 'Inter, sans-serif', fontSize: 13, cursor: 'pointer' }}>+ Add Credits</button>
            <button onClick={exportCSV} style={{ background: 'transparent', border: '1px solid #2e2e35', color: '#8a8a99', padding: '10px 20px', borderRadius: 8, fontFamily: 'Inter, sans-serif', fontSize: 13, cursor: 'pointer' }}>⬇ Export</button>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
          {[
            { label: 'Total Keys', value: keys.length, color: '#f2f2f2' },
            { label: 'Active Keys', value: keys.filter(k => !k.revoked).length, color: '#a3e635' },
            { label: 'Total Comments', value: keys.reduce((s, k) => s + (k.success_count || 0), 0).toLocaleString(), color: '#60a5fa' },
            { label: 'Est. Revenue', value: '$' + totalRevenue, color: '#fbbf24' },
          ].map((s, i) => (
            <div key={i} style={{ background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 14, padding: '24px' }}>
              <div style={{ color: '#5a5a66', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>{s.label}</div>
              <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 32, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 10, padding: 4, width: 'fit-content' }}>
          {[['keys', 'License Keys'], ['usage', 'Usage Log']].map(([t, label]) => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '8px 20px', borderRadius: 7, border: 'none', cursor: 'pointer',
              background: tab === t ? '#1f1f24' : 'transparent',
              color: tab === t ? '#f2f2f2' : '#5a5a66',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 13,
              transition: 'all 0.2s'
            }}>{label}</button>
          ))}
        </div>

        {/* Search */}
        {tab === 'keys' && (
          <input placeholder="Search by key or email..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', maxWidth: 400, background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 8, color: '#f2f2f2', padding: '10px 14px', fontSize: 13, marginBottom: 16 }}
          />
        )}

        {/* Keys Table */}
        {tab === 'keys' && (
          <div style={{ background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 16, overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #1f1f24' }}>
                    {['Key', 'Email', 'Plan', 'Credits Left', 'Used', 'Comments', 'Last Used', 'Status', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '14px 16px', textAlign: 'left', color: '#5a5a66', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500, whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredKeys.map((k, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #161618', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#121214'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '12px 16px', color: '#a3e635', fontSize: 12, whiteSpace: 'nowrap', fontFamily: 'JetBrains Mono, monospace' }}>{k.license_key}</td>
                      <td style={{ padding: '12px 16px', color: '#8a8a99', fontSize: 12 }}>{k.email}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: '#1f1f24', color: '#8a8a99', padding: '3px 10px', borderRadius: 6, fontSize: 11, textTransform: 'uppercase' }}>{k.plan}</span>
                      </td>
                      <td style={{ padding: '12px 16px', color: k.credits_remaining < 50 ? '#f87171' : '#f2f2f2', fontSize: 13, fontWeight: 600 }}>{k.credits_remaining?.toLocaleString()}</td>
                      <td style={{ padding: '12px 16px', color: '#8a8a99', fontSize: 12 }}>{k.credits_used?.toLocaleString()}</td>
                      <td style={{ padding: '12px 16px', color: '#8a8a99', fontSize: 12 }}>{k.success_count?.toLocaleString() || 0}</td>
                      <td style={{ padding: '12px 16px', color: '#5a5a66', fontSize: 12, whiteSpace: 'nowrap' }}>{fmt(k.last_used)}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: k.revoked ? 'rgba(248,113,113,0.1)' : 'rgba(163,230,53,0.1)', color: k.revoked ? '#f87171' : '#a3e635', border: `1px solid ${k.revoked ? '#7f1d1d' : '#2d6e11'}`, padding: '3px 10px', borderRadius: 6, fontSize: 11 }}>
                          {k.revoked ? 'revoked' : 'active'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {!k.revoked && (
                          <button onClick={() => setRevokeTarget(k)} style={{ background: 'transparent', border: '1px solid #3f1010', color: '#f87171', padding: '4px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Revoke</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredKeys.length === 0 && <div style={{ padding: '48px', textAlign: 'center', color: '#5a5a66' }}>No keys found</div>}
            </div>
          </div>
        )}

        {/* Usage Table */}
        {tab === 'usage' && (
          <div style={{ background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 16, overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #1f1f24' }}>
                    {['Time', 'Key', 'Post', 'Comment', 'Status'].map(h => (
                      <th key={h} style={{ padding: '14px 16px', textAlign: 'left', color: '#5a5a66', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {usage.map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #161618' }}>
                      <td style={{ padding: '10px 16px', color: '#5a5a66', fontSize: 12, whiteSpace: 'nowrap' }}>{fmt(row.created_at)}</td>
                      <td style={{ padding: '10px 16px', color: '#a3e635', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}>{row.license_key}</td>
                      <td style={{ padding: '10px 16px', fontSize: 12, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <a href={row.post_url} target="_blank" rel="noreferrer" style={{ color: '#60a5fa' }}>
                          {(row.post_url||'').replace('https://www.instagram.com/','').replace(/\/$/,'')}
                        </a>
                      </td>
                      <td style={{ padding: '10px 16px', color: '#f2f2f2', fontSize: 12, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>"{row.comment}"</td>
                      <td style={{ padding: '10px 16px' }}>
                        <span style={{ background: row.status === 'success' ? 'rgba(163,230,53,0.1)' : 'rgba(248,113,113,0.1)', color: row.status === 'success' ? '#a3e635' : '#f87171', border: `1px solid ${row.status === 'success' ? '#2d6e11' : '#7f1d1d'}`, padding: '3px 10px', borderRadius: 6, fontSize: 11 }}>{row.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Message */}
        {msg && <div style={{ marginTop: 16, color: msg.startsWith('✓') ? '#a3e635' : '#f87171', fontSize: 13 }}>{msg}</div>}
      </div>

      {/* Modals */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)' }}
          onClick={e => { if (e.target === e.currentTarget) setModal(null) }}
        >
          <div style={{ background: '#0e0e0e', border: '1px solid #2e2e35', borderRadius: 16, padding: '36px', width: '100%', maxWidth: 440 }}>
            <h3 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 22, marginBottom: 24 }}>
              {modal === 'create' ? 'Create License Key' : 'Add Credits'}
            </h3>

            {modal === 'create' && <>
              <input placeholder="Email *" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                style={{ width: '100%', background: '#161618', border: '1px solid #2e2e35', borderRadius: 8, color: '#f2f2f2', padding: '11px 14px', fontSize: 13, marginBottom: 10 }} />
              <select value={form.plan} onChange={e => setForm({...form, plan: e.target.value, credits: ''})}
                style={{ width: '100%', background: '#161618', border: '1px solid #2e2e35', borderRadius: 8, color: '#f2f2f2', padding: '11px 14px', fontSize: 13, marginBottom: 10 }}>
                <option value="starter">Starter (1,000 credits)</option>
                <option value="growth">Growth (5,000 credits)</option>
                <option value="pro">Pro (10,000 credits)</option>
              </select>
              <input placeholder={`Custom credits (default: ${PLAN_CREDITS[form.plan]})`} value={form.credits} onChange={e => setForm({...form, credits: e.target.value})}
                style={{ width: '100%', background: '#161618', border: '1px solid #2e2e35', borderRadius: 8, color: '#f2f2f2', padding: '11px 14px', fontSize: 13, marginBottom: 10 }} />
              <input placeholder="Custom key (optional — auto-generated if empty)" value={form.key} onChange={e => setForm({...form, key: e.target.value.toUpperCase()})}
                style={{ width: '100%', background: '#161618', border: '1px solid #2e2e35', borderRadius: 8, color: '#f2f2f2', padding: '11px 14px', fontSize: 13, marginBottom: 20, fontFamily: 'JetBrains Mono, monospace' }} />
              <button onClick={createKey} style={{ width: '100%', background: '#a3e635', color: '#080808', padding: '13px', borderRadius: 8, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 14, cursor: 'pointer' }}>Create Key</button>
            </>}

            {modal === 'credits' && <>
              <select value={form.key} onChange={e => setForm({...form, key: e.target.value})}
                style={{ width: '100%', background: '#161618', border: '1px solid #2e2e35', borderRadius: 8, color: '#f2f2f2', padding: '11px 14px', fontSize: 12, marginBottom: 10, fontFamily: 'JetBrains Mono, monospace' }}>
                <option value="">Select a key...</option>
                {keys.filter(k => !k.revoked).map(k => (
                  <option key={k.license_key} value={k.license_key}>{k.license_key} — {k.email} ({k.credits_remaining} left)</option>
                ))}
              </select>
              <input type="number" placeholder="Credits to add" value={form.credits} onChange={e => setForm({...form, credits: e.target.value})}
                style={{ width: '100%', background: '#161618', border: '1px solid #2e2e35', borderRadius: 8, color: '#f2f2f2', padding: '11px 14px', fontSize: 13, marginBottom: 20 }} />
              <button onClick={addCredits} style={{ width: '100%', background: '#a3e635', color: '#080808', padding: '13px', borderRadius: 8, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 14, cursor: 'pointer' }}>Add Credits</button>
            </>}
          </div>
        </div>
      )}

      {/* Revoke confirmation modal */}
      {revokeTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)' }}
          onClick={e => { if (e.target === e.currentTarget) setRevokeTarget(null) }}
        >
          <div style={{ background: '#0e0e0e', border: '1px solid #3f1010', borderRadius: 16, padding: '36px', width: '100%', maxWidth: 420 }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(248,113,113,0.1)', border: '1px solid #3f1010', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <h3 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 22, marginBottom: 10 }}>Revoke license key?</h3>
            <p style={{ color: '#8a8a99', fontSize: 13, lineHeight: 1.7, marginBottom: 6 }}>
              This will immediately deactivate the key. The user will no longer be able to use their remaining credits.
            </p>
            <div style={{ background: '#161618', border: '1px solid #2e2e35', borderRadius: 8, padding: '12px 14px', marginBottom: 24 }}>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, color: '#f2f2f2', marginBottom: 3 }}>{revokeTarget.license_key}</div>
              <div style={{ fontSize: 12, color: '#6a6a77' }}>{revokeTarget.email} · {revokeTarget.credits_remaining} credits left</div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setRevokeTarget(null)} style={{ flex: 1, background: 'transparent', border: '1px solid #2e2e35', color: '#8a8a99', padding: '12px', borderRadius: 8, fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: 14, cursor: 'pointer' }}>Cancel</button>
              <button onClick={() => revokeKey(revokeTarget.license_key)} style={{ flex: 1, background: '#f87171', color: '#080808', padding: '12px', borderRadius: 8, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 14, cursor: 'pointer' }}>Revoke Key</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
