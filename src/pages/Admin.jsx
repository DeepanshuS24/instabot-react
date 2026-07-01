import React, { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'

const PLAN_CREDITS = { starter: 1000, growth: 5000, pro: 10000 }
const PRICES = { starter: 12, growth: 49, pro: 99 }
const DAY = 24 * 60 * 60 * 1000

// All admin operations go through /api/admin (password verified server-side)
async function adminCall(password, action, params = {}) {
  const res = await fetch('/api/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password, action, ...params })
  })
  return res.json()
}

function fmt(ts) {
  if (!ts) return '—'
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function flagEmoji(cc) {
  if (!cc || cc.length !== 2 || !/^[a-zA-Z]+$/.test(cc)) return '🌐'
  return cc.toUpperCase().replace(/./g, c => String.fromCodePoint(127397 + c.charCodeAt(0)))
}

/* ── Icons ─────────────────────────────────────────────── */

const Icon = {
  overview: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>,
  keys: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>,
  usage: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>,
  site: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>,
  logout: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  refresh: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
}

/* ── Small building blocks ─────────────────────────────── */

const card = { background: '#0e0e0e', border: '1px solid #1a1a1e', borderRadius: 16, padding: 24 }

function Chip({ active, label, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: '6px 14px', borderRadius: 100, fontSize: 12, cursor: 'pointer',
      fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, border: '1px solid', transition: 'all 0.15s',
      background: active ? 'rgba(163,230,53,0.1)' : 'transparent',
      borderColor: active ? '#2d6e11' : '#1f1f24',
      color: active ? '#a3e635' : '#5a5a66',
    }}>{label}</button>
  )
}

function Pager({ page, pages, onPage }) {
  if (pages <= 1) return null
  const btn = disabled => ({
    background: 'transparent', border: '1px solid #1f1f24', color: disabled ? '#3a3a44' : '#8a8a99',
    padding: '6px 14px', borderRadius: 8, fontSize: 12, cursor: disabled ? 'default' : 'pointer', fontFamily: 'Inter, sans-serif',
  })
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '16px 0 4px' }}>
      <button disabled={page <= 1} onClick={() => onPage(page - 1)} style={btn(page <= 1)}>← Prev</button>
      <span style={{ color: '#8a8a99', fontSize: 12, fontFamily: 'Inter, sans-serif' }}>Page {page} of {pages}</span>
      <button disabled={page >= pages} onClick={() => onPage(page + 1)} style={btn(page >= pages)}>Next →</button>
    </div>
  )
}

function BarChart({ data, color = '#a3e635', prefix = '', height = 150 }) {
  const [hover, setHover] = useState(null)
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height }}>
        {data.map((d, i) => (
          <div key={i}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', cursor: 'default' }}>
            <div style={{
              position: 'relative',
              height: `${(d.value / max) * 100}%`, minHeight: d.value > 0 ? 3 : 1,
              background: d.value > 0 ? color : '#1a1a1e', borderRadius: '3px 3px 0 0',
              transition: 'height .4s, filter .15s', opacity: d.value > 0 ? 1 : 0.5,
              filter: hover === i && d.value > 0 ? 'brightness(1.25)' : 'none',
            }}>
              {hover === i && (
                <div style={{
                  position: 'absolute', bottom: '100%', left: '50%',
                  transform: 'translate(-50%, -10px)', zIndex: 10, pointerEvents: 'none',
                  background: 'rgba(22,22,24,0.97)', border: '1px solid #2e2e35', borderRadius: 9,
                  padding: '7px 13px', whiteSpace: 'nowrap', textAlign: 'center',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.55)', backdropFilter: 'blur(8px)',
                  animation: 'fadeIn .12s ease both',
                }}>
                  <div style={{ color: '#5a5a66', fontSize: 10, fontFamily: 'Inter, sans-serif', marginBottom: 2 }}>{d.label}</div>
                  <div style={{ color: '#f2f2f2', fontSize: 14, fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>{prefix}{d.value.toLocaleString()}</div>
                  {/* arrow */}
                  <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderTop: '5px solid #2e2e35' }} />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 3, marginTop: 7 }}>
        {data.map((d, i) => (
          <div key={i} style={{ flex: 1, textAlign: 'center', color: hover === i ? '#8a8a99' : '#5a5a66', fontSize: 9, overflow: 'visible', whiteSpace: 'nowrap', fontFamily: 'Inter, sans-serif', transition: 'color .15s' }}>
            {d.showLabel ? d.label : ''}
          </div>
        ))}
      </div>
    </div>
  )
}

function HBar({ rows, color }) {
  const max = Math.max(...rows.map(r => r.value), 1)
  return rows.map(r => (
    <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 11 }}>
      {r.icon !== undefined && <span style={{ fontSize: 15, width: 22 }}>{r.icon}</span>}
      <span style={{ color: '#8a8a99', fontSize: 12, width: 58, fontFamily: 'Inter, sans-serif', textTransform: r.cap ? 'capitalize' : 'none' }}>{r.label}</span>
      <div style={{ flex: 1, height: 6, background: '#161618', borderRadius: 100, overflow: 'hidden' }}>
        <div style={{ width: `${(r.value / max) * 100}%`, height: '100%', background: r.color || color, borderRadius: 100 }} />
      </div>
      <span style={{ color: '#f2f2f2', fontSize: 12, fontWeight: 600, width: 30, textAlign: 'right' }}>{r.value}</span>
    </div>
  ))
}

/* ── Admin app ─────────────────────────────────────────── */

export default function Admin() {
  const [authed, setAuthed]     = useState(false)
  const [adminPwd, setAdminPwd] = useState('')   // never stored — used only for API calls
  const [password, setPassword] = useState('')
  const [keys, setKeys]         = useState([])
  const [usage, setUsage]       = useState([])
  const [purchases, setPurchases] = useState([])
  const [loading, setLoading]   = useState(false)
  const [page, setPage]         = useState('overview')
  const [modal, setModal]       = useState(null)
  const [revokeTarget, setRevokeTarget] = useState(null)
  const [form, setForm]         = useState({ email: '', plan: 'starter', credits: '', key: '' })
  const [loginMsg, setLoginMsg] = useState('')
  const [toasts, setToasts]     = useState([])
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 900 : false)

  // keys page
  const [search, setSearch]       = useState('')
  const [keyFilter, setKeyFilter] = useState('all')
  const [keysPage, setKeysPage]   = useState(1)
  // usage page
  const [usageRange, setUsageRange]   = useState('all')
  const [usageSearch, setUsageSearch] = useState('')
  const [usagePage, setUsagePage]     = useState(1)
  // revenue chart
  const [revMode, setRevMode] = useState('daily')

  useEffect(() => { if (authed) loadAll() }, [authed])
  useEffect(() => { setKeysPage(1) }, [search, keyFilter])
  useEffect(() => { setUsagePage(1) }, [usageRange, usageSearch])
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 900)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  function toast(text, type = 'success', ttl = 4000, copy = null) {
    const id = Date.now() + Math.random()
    setToasts(t => [...t, { id, text, type, copy }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), ttl)
  }
  function dismissToast(t) {
    if (t.copy && navigator.clipboard) {
      navigator.clipboard.writeText(t.copy)
      setToasts(list => list.filter(x => x.id !== t.id))
      toast('✓ Copied to clipboard', 'success', 1800)
      return
    }
    setToasts(list => list.filter(x => x.id !== t.id))
  }

  async function loadAll() {
    setLoading(true)
    try {
      const data = await adminCall(adminPwd, 'list')
      if (data.error) { toast('Session expired — please log in again', 'error'); setAuthed(false); return }
      setKeys(data.keys || [])
      setUsage(data.usage || [])
      setPurchases(data.purchases || [])
    } finally { setLoading(false) }
  }

  async function login() {
    const data = await adminCall(password, 'list')
    if (data.error) { setLoginMsg('Wrong password'); return }
    setAdminPwd(password)  // keep in memory only — never in localStorage
    setPassword('')
    setLoginMsg('')
    setKeys(data.keys || [])
    setUsage(data.usage || [])
    setPurchases(data.purchases || [])
    setAuthed(true)
  }

  function signOut() {
    setAuthed(false)
    setAdminPwd('')
    setKeys([])
    setUsage([])
    setPurchases([])
  }

  async function createKey() {
    const data = await adminCall(adminPwd, 'create', {
      email: form.email, plan: form.plan, credits: form.credits, key: form.key
    })
    if (data.error) { toast('Error: ' + data.error, 'error'); return }
    setModal(null)
    setForm({ email: '', plan: 'starter', credits: '', key: '' })
    toast(`✓ Created ${data.key} — click to copy`, 'success', 10000, data.key)
    loadAll()
  }

  async function addCredits() {
    const cur = keys.find(k => k.license_key === form.key)
    if (!cur) { toast('Key not found', 'error'); return }
    const add = parseInt(form.credits)
    if (!add) { toast('Enter a credit amount', 'error'); return }
    const data = await adminCall(adminPwd, 'add-credits', {
      key: form.key, credits: form.credits,
      currentRemaining: cur.credits_remaining, currentTotal: cur.credits_total
    })
    if (data.error) { toast('Error: ' + data.error, 'error'); return }
    setModal(null)
    setForm({ email: '', plan: 'starter', credits: '', key: '' })
    toast(`✓ Added ${add.toLocaleString()} credits to ${form.key}`)
    loadAll()
  }

  async function revokeKey(key) {
    const data = await adminCall(adminPwd, 'revoke', { key })
    setRevokeTarget(null)
    if (data.error) { toast('Error: ' + data.error, 'error'); return }
    toast(`✓ Revoked ${key}`)
    loadAll()
  }

  async function restoreKey(key) {
    const data = await adminCall(adminPwd, 'unrevoke', { key })
    if (data.error) { toast('Error: ' + data.error, 'error'); return }
    toast(`✓ Restored ${key}`)
    loadAll()
  }

  function copyKey(key) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(key)
      toast('✓ Copied ' + key, 'success', 1800)
    }
  }

  function exportCSV() {
    const rows = [['Key', 'Email', 'Plan', 'Country', 'Credits Left', 'Credits Used', 'Comments', 'Created', 'Last Used', 'Revoked']]
    keys.forEach(k => rows.push([k.license_key, k.email, k.plan, k.country || '', k.credits_remaining, k.credits_used, k.success_count, k.created_at || '', k.last_used || '', k.revoked]))
    const csv = rows.map(r => r.join(',')).join('\n')
    const a = document.createElement('a')
    a.href = 'data:text/csv,' + encodeURIComponent(csv)
    a.download = 'komently-keys.csv'
    a.click()
    toast('✓ CSV exported')
  }

  /* ── Derived stats ──────────────────────────────────── */

  const stats = useMemo(() => {
    const now = Date.now()
    const isPaid = k => !!PRICES[k.plan]
    const activeUsers = keys.filter(k => !k.revoked && k.last_used && (now - new Date(k.last_used).getTime()) < 7 * DAY).length
    const paidUsers   = keys.filter(k => isPaid(k) && !k.revoked).length
    const trialUsers  = keys.filter(k => !isPaid(k) && !k.revoked).length
    const revenueAll  = purchases.reduce((s, p) => s + (Number(p.amount) || 0), 0)
    const monthStart  = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime()
    const revenueMonth = purchases.filter(p => p.created_at && new Date(p.created_at).getTime() >= monthStart)
      .reduce((s, p) => s + (Number(p.amount) || 0), 0)
    const commentsTotal = keys.reduce((s, k) => s + (k.success_count || 0), 0)
    const commentsWeek  = usage.filter(u => u.status === 'success' && (now - new Date(u.created_at).getTime()) < 7 * DAY).length
    return { activeUsers, paidUsers, trialUsers, revenueAll, revenueMonth, commentsTotal, commentsWeek }
  }, [keys, usage, purchases])

  const dailyRevenue = useMemo(() => {
    const now = Date.now()
    const days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(now - (29 - i) * DAY)
      return { key: d.toDateString(), label: `${d.getDate()}/${d.getMonth() + 1}`, value: 0, showLabel: i % 5 === 4 }
    })
    const map = Object.fromEntries(days.map(d => [d.key, d]))
    purchases.forEach(p => {
      if (!p.created_at) return
      const bucket = map[new Date(p.created_at).toDateString()]
      if (bucket) bucket.value += Number(p.amount) || 0
    })
    return days
  }, [purchases])

  const monthlyRevenue = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(new Date().getFullYear(), new Date().getMonth() - (5 - i), 1)
      return { key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString([], { month: 'short' }), value: 0, showLabel: true }
    })
    const map = Object.fromEntries(months.map(m => [m.key, m]))
    purchases.forEach(p => {
      if (!p.created_at) return
      const d = new Date(p.created_at)
      const bucket = map[`${d.getFullYear()}-${d.getMonth()}`]
      if (bucket) bucket.value += Number(p.amount) || 0
    })
    return months
  }, [purchases])

  const countryStats = useMemo(() => {
    const counts = {}
    keys.forEach(k => {
      const c = k.country ? k.country.toUpperCase() : 'Unknown'
      counts[c] = (counts[c] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8)
      .map(([cc, count]) => ({ label: cc, value: count, icon: cc === 'Unknown' ? '🌐' : flagEmoji(cc) }))
  }, [keys])

  const planDist = useMemo(() => {
    const counts = { trial: 0, starter: 0, growth: 0, pro: 0 }
    keys.forEach(k => { counts[PRICES[k.plan] ? k.plan : 'trial'] += 1 })
    const colors = { trial: '#5a5a66', starter: '#a3e635', growth: '#60a5fa', pro: '#a78bfa' }
    return Object.entries(counts).map(([plan, count]) => ({ label: plan, value: count, color: colors[plan], cap: true }))
  }, [keys])

  /* ── Filtered tables ────────────────────────────────── */

  const PER_KEYS = 25
  const filteredKeys = keys.filter(k => {
    const q = search.toLowerCase()
    const matchQ = !q || k.license_key?.toLowerCase().includes(q) || k.email?.toLowerCase().includes(q)
    const isPaid = !!PRICES[k.plan]
    const matchF =
      keyFilter === 'all'     ? true :
      keyFilter === 'active'  ? !k.revoked :
      keyFilter === 'revoked' ? !!k.revoked :
      keyFilter === 'trial'   ? !isPaid :
      isPaid
    return matchQ && matchF
  })
  const keysPages = Math.max(1, Math.ceil(filteredKeys.length / PER_KEYS))
  const pagedKeys = filteredKeys.slice((keysPage - 1) * PER_KEYS, keysPage * PER_KEYS)

  const PER_USAGE = 50
  const filteredUsage = usage.filter(u => {
    const q = usageSearch.toLowerCase()
    const matchQ = !q || u.license_key?.toLowerCase().includes(q) || u.comment?.toLowerCase().includes(q)
    let matchR = true
    const ts = new Date(u.created_at).getTime()
    const now = Date.now()
    if (usageRange === 'today') {
      matchR = new Date(u.created_at).toDateString() === new Date().toDateString()
    } else if (usageRange === 'week') {
      matchR = (now - ts) < 7 * DAY
    } else if (usageRange === 'month') {
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime()
      matchR = ts >= monthStart
    }
    return matchQ && matchR
  })
  const usagePages = Math.max(1, Math.ceil(filteredUsage.length / PER_USAGE))
  const pagedUsage = filteredUsage.slice((usagePage - 1) * PER_USAGE, usagePage * PER_USAGE)
  const usageSuccess = filteredUsage.filter(u => u.status === 'success').length

  /* ── Login screen ───────────────────────────────────── */

  if (!authed) return (
    <div style={{ minHeight: '100vh', background: '#080808', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: '#0e0e0e', border: '1px solid #1f1f24', borderRadius: 20, padding: '48px 40px', maxWidth: 400, width: '100%', textAlign: 'center' }}>
        <img src="/logo.png" alt="" style={{ width: 44, height: 44, borderRadius: 12, marginBottom: 18 }} />
        <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 24, marginBottom: 6 }}>Komently Admin</h2>
        <p style={{ color: '#5a5a66', fontSize: 13, marginBottom: 24 }}>Enter your admin password to continue</p>
        <input type="password" placeholder="Admin password" value={password}
          onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && login()}
          style={{ width: '100%', background: '#161618', border: '1px solid #2e2e35', borderRadius: 10, color: '#f2f2f2', padding: '13px 16px', fontSize: 14, marginBottom: 12 }}
        />
        {loginMsg && <div style={{ color: '#f87171', fontSize: 12, marginBottom: 12 }}>{loginMsg}</div>}
        <button onClick={login} style={{
          width: '100%', background: '#a3e635', color: '#080808', padding: '13px',
          borderRadius: 10, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 15, cursor: 'pointer'
        }}>Login →</button>
      </div>
    </div>
  )

  /* ── Shared bits ────────────────────────────────────── */

  const NAV = [
    ['overview', 'Overview', Icon.overview],
    ['keys', 'License Keys', Icon.keys],
    ['usage', 'Usage Log', Icon.usage],
  ]

  const titles = {
    overview: ['Overview', 'Your business at a glance'],
    keys: ['License Keys', `${keys.length} keys · ${stats.paidUsers} paid · ${stats.trialUsers} trial`],
    usage: ['Usage Log', `${usage.length} recent runs recorded`],
  }

  const actionBtn = (primary = false) => ({
    background: primary ? '#a3e635' : 'transparent',
    border: primary ? 'none' : '1px solid #2e2e35',
    color: primary ? '#080808' : '#8a8a99',
    padding: '9px 18px', borderRadius: 8, fontSize: 13, cursor: 'pointer',
    fontFamily: primary ? 'Space Grotesk, sans-serif' : 'Inter, sans-serif',
    fontWeight: primary ? 700 : 400,
    display: 'inline-flex', alignItems: 'center', gap: 7,
  })

  const th = { padding: '13px 16px', textAlign: 'left', color: '#5a5a66', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500, whiteSpace: 'nowrap' }
  const tableWrap = { background: '#0e0e0e', border: '1px solid #1a1a1e', borderRadius: 16, overflow: 'hidden' }

  /* ── Layout ─────────────────────────────────────────── */

  return (
    <div style={{ minHeight: '100vh', background: '#080808', display: 'flex', flexDirection: isMobile ? 'column' : 'row' }}>

      {/* Toasts */}
      <div style={{ position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 300, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center', width: 'min(92vw, 560px)', pointerEvents: 'none' }}>
        {toasts.map(t => (
          <div key={t.id} onClick={() => dismissToast(t)} style={{
            pointerEvents: 'auto', cursor: 'pointer',
            background: t.type === 'error' ? 'rgba(42,12,12,0.96)' : 'rgba(16,24,8,0.96)',
            border: `1px solid ${t.type === 'error' ? '#7f1d1d' : '#2d6e11'}`,
            color: t.type === 'error' ? '#f87171' : '#a3e635',
            padding: '12px 22px', borderRadius: 10, fontSize: 13, fontFamily: 'Inter, sans-serif',
            boxShadow: '0 12px 40px rgba(0,0,0,0.55)', backdropFilter: 'blur(12px)',
            animation: 'slideDown .25s cubic-bezier(0.22,1,.36,1) both', maxWidth: '100%',
          }}>{t.text}</div>
        ))}
      </div>

      {/* ── Sidebar (desktop) / Top bar (mobile) ── */}
      <aside style={isMobile ? {
        borderBottom: '1px solid #161618', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, position: 'sticky', top: 0, background: 'rgba(8,8,8,0.95)', backdropFilter: 'blur(16px)', zIndex: 100, overflowX: 'auto',
      } : {
        width: 232, flexShrink: 0, borderRight: '1px solid #161618', padding: '24px 14px',
        position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column',
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: isMobile ? 0 : '0 10px', marginBottom: isMobile ? 0 : 28, flexShrink: 0 }}>
          <img src="/logo.png" alt="" style={{ width: 28, height: 28, borderRadius: 7 }} />
          {!isMobile && (
            <div>
              <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 15, lineHeight: 1.1 }}>Komently</div>
              <div style={{ color: '#5a5a66', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Admin</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ display: 'flex', flexDirection: isMobile ? 'row' : 'column', gap: 4, flex: isMobile ? 1 : 'none' }}>
          {NAV.map(([id, label, icon]) => (
            <button key={id} onClick={() => setPage(id)} style={{
              display: 'flex', alignItems: 'center', gap: 10, width: isMobile ? 'auto' : '100%',
              padding: isMobile ? '8px 14px' : '10px 12px', borderRadius: 9, border: 'none', cursor: 'pointer',
              background: page === id ? 'rgba(163,230,53,0.08)' : 'transparent',
              color: page === id ? '#a3e635' : '#6a6a77',
              fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: 13,
              transition: 'all 0.15s', whiteSpace: 'nowrap', textAlign: 'left',
            }}
              onMouseEnter={e => { if (page !== id) e.currentTarget.style.color = '#d4d4e0' }}
              onMouseLeave={e => { if (page !== id) e.currentTarget.style.color = '#6a6a77' }}
            >{icon}{label}</button>
          ))}
        </nav>

        {/* Footer links */}
        {!isMobile ? (
          <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 9, color: '#5a5a66', fontSize: 12.5, fontFamily: 'Inter, sans-serif', textDecoration: 'none' }}
              onMouseEnter={e => e.currentTarget.style.color = '#d4d4e0'}
              onMouseLeave={e => e.currentTarget.style.color = '#5a5a66'}
            >{Icon.site} View site</Link>
            <button onClick={signOut} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 9, color: '#5a5a66', fontSize: 12.5, fontFamily: 'Inter, sans-serif', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
              onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
              onMouseLeave={e => e.currentTarget.style.color = '#5a5a66'}
            >{Icon.logout} Sign out</button>
          </div>
        ) : (
          <button onClick={signOut} style={{ background: 'transparent', border: 'none', color: '#5a5a66', cursor: 'pointer', flexShrink: 0, padding: 6 }}>{Icon.logout}</button>
        )}
      </aside>

      {/* ── Main ── */}
      <main style={{ flex: 1, minWidth: 0 }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: isMobile ? '24px 16px 60px' : '36px 36px 80px' }}>

          {/* Page header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 28, flexWrap: 'wrap', gap: 14 }}>
            <div>
              <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 26, letterSpacing: '-0.02em' }}>{titles[page][0]}</h1>
              <div style={{ color: '#5a5a66', fontSize: 13, marginTop: 4 }}>{loading ? 'Refreshing…' : titles[page][1]}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {page === 'keys' && <>
                <button onClick={() => setModal('create')} style={actionBtn(true)}>+ Create Key</button>
                <button onClick={() => setModal('credits')} style={actionBtn()}>+ Add Credits</button>
                <button onClick={exportCSV} style={actionBtn()}>⬇ Export CSV</button>
              </>}
              <button onClick={loadAll} style={actionBtn()}>{Icon.refresh} Refresh</button>
            </div>
          </div>

          {/* ════ OVERVIEW ════ */}
          {page === 'overview' && (
            <>
              {/* Users row */}
              <div style={{ color: '#5a5a66', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>Users</div>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 28 }}>
                {[
                  { label: 'Total', value: keys.length, sub: 'all keys ever issued', color: '#f2f2f2' },
                  { label: 'Active', value: stats.activeUsers, sub: 'used in last 7 days', color: '#a3e635' },
                  { label: 'Paid', value: stats.paidUsers, sub: 'non-revoked paid plans', color: '#60a5fa' },
                  { label: 'Trial', value: stats.trialUsers, sub: 'free trial users', color: '#8a8a99' },
                ].map((s, i) => (
                  <div key={i} style={{ ...card, padding: '18px 20px' }}>
                    <div style={{ color: '#5a5a66', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>{s.label}</div>
                    <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 26, color: s.color, lineHeight: 1.1 }}>{s.value}</div>
                    <div style={{ color: '#3a3a44', fontSize: 11, marginTop: 5 }}>{s.sub}</div>
                  </div>
                ))}
              </div>

              {/* Revenue + activity row */}
              <div style={{ color: '#5a5a66', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>Revenue & Activity</div>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 16 }}>
                {[
                  { label: 'Revenue · All Time', value: '$' + stats.revenueAll.toLocaleString(), sub: `${purchases.length} recorded payments`, color: '#fbbf24' },
                  { label: 'Revenue · This Month', value: '$' + stats.revenueMonth.toLocaleString(), sub: 'from recorded payments', color: '#fbbf24' },
                  { label: 'Comments · Total', value: stats.commentsTotal.toLocaleString(), sub: 'successfully posted', color: '#a78bfa' },
                  { label: 'Comments · This Week', value: stats.commentsWeek.toLocaleString(), sub: 'last 7 days', color: '#a78bfa' },
                ].map((s, i) => (
                  <div key={i} style={{ ...card, padding: '18px 20px' }}>
                    <div style={{ color: '#5a5a66', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>{s.label}</div>
                    <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 900, fontSize: 26, color: s.color, lineHeight: 1.1 }}>{s.value}</div>
                    <div style={{ color: '#3a3a44', fontSize: 11, marginTop: 5 }}>{s.sub}</div>
                  </div>
                ))}
              </div>

              {/* Revenue chart */}
              <div style={{ ...card, marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 16 }}>Revenue Trend</div>
                    <div style={{ color: '#5a5a66', fontSize: 11, marginTop: 2 }}>real recorded payments · includes top-ups</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Chip active={revMode === 'daily'} label={isMobile ? 'Daily · 14d' : 'Daily · 30d'} onClick={() => setRevMode('daily')} />
                    <Chip active={revMode === 'monthly'} label="Monthly · 6mo" onClick={() => setRevMode('monthly')} />
                  </div>
                </div>
                <BarChart
                  data={revMode === 'daily'
                    ? (isMobile ? dailyRevenue.slice(-14).map((d, i) => ({ ...d, showLabel: i % 3 === 1 })) : dailyRevenue)
                    : monthlyRevenue}
                  color="#fbbf24" prefix="$" height={isMobile ? 130 : 170} />
              </div>

              {/* Countries + plans */}
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16 }}>
                <div style={card}>
                  <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 16, marginBottom: 4 }}>Users by Country</div>
                  <div style={{ color: '#5a5a66', fontSize: 11, marginBottom: 18 }}>from payment billing data</div>
                  <HBar rows={countryStats} color="#60a5fa" />
                  {countryStats.length === 1 && countryStats[0].label === 'Unknown' && (
                    <div style={{ color: '#3a3a44', fontSize: 11, lineHeight: 1.6, marginTop: 8 }}>
                      Country tracking starts with new purchases — existing keys were created before billing country was recorded.
                    </div>
                  )}
                </div>
                <div style={card}>
                  <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 16, marginBottom: 4 }}>Plan Distribution</div>
                  <div style={{ color: '#5a5a66', fontSize: 11, marginBottom: 18 }}>all keys including revoked</div>
                  <HBar rows={planDist} />
                </div>
              </div>
            </>
          )}

          {/* ════ LICENSE KEYS ════ */}
          {page === 'keys' && (
            <>
              <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                <input placeholder="Search by key or email..." value={search} onChange={e => setSearch(e.target.value)}
                  style={{ flex: isMobile ? '1 1 100%' : '1 1 220px', maxWidth: isMobile ? 'none' : 320, background: '#0e0e0e', border: '1px solid #1a1a1e', borderRadius: 8, color: '#f2f2f2', padding: '10px 14px', fontSize: 13 }}
                />
                <div style={{ display: 'flex', gap: 6, flexWrap: 'nowrap', overflowX: 'auto', maxWidth: '100%', paddingBottom: 2 }}>
                  {[['all', 'All'], ['active', 'Active'], ['revoked', 'Revoked'], ['paid', 'Paid'], ['trial', 'Trial']].map(([f, label]) => (
                    <Chip key={f} active={keyFilter === f} label={label} onClick={() => setKeyFilter(f)} />
                  ))}
                </div>
                <span style={{ color: '#5a5a66', fontSize: 12, marginLeft: 'auto' }}>{filteredKeys.length} keys</span>
              </div>

              {isMobile ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {pagedKeys.map((k, i) => (
                    <div key={i} style={{ ...card, padding: '16px 18px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <span onClick={() => copyKey(k.license_key)} style={{ color: '#a3e635', fontSize: 12, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{k.license_key}</span>
                        <span style={{ flexShrink: 0, background: k.revoked ? 'rgba(248,113,113,0.1)' : 'rgba(163,230,53,0.1)', color: k.revoked ? '#f87171' : '#a3e635', border: `1px solid ${k.revoked ? '#7f1d1d' : '#2d6e11'}`, padding: '3px 10px', borderRadius: 6, fontSize: 11 }}>
                          {k.revoked ? 'revoked' : 'active'}
                        </span>
                      </div>
                      <div style={{ color: '#8a8a99', fontSize: 12, marginBottom: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{k.email}</div>
                      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 12 }}>
                        <span style={{ background: '#1a1a1e', color: '#8a8a99', padding: '3px 10px', borderRadius: 6, fontSize: 11, textTransform: 'uppercase' }}>{k.plan}</span>
                        {k.country && <span style={{ fontSize: 12, color: '#8a8a99' }}>{flagEmoji(k.country)} {k.country.toUpperCase()}</span>}
                        <span style={{ fontSize: 12, color: k.credits_remaining < 50 ? '#f87171' : '#f2f2f2', fontWeight: 600 }}>{k.credits_remaining?.toLocaleString()} <span style={{ color: '#5a5a66', fontWeight: 400 }}>left</span></span>
                        <span style={{ fontSize: 12, color: '#8a8a99' }}>{k.success_count?.toLocaleString() || 0} <span style={{ color: '#5a5a66' }}>comments</span></span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: '#5a5a66', fontSize: 11 }}>Last used: {fmt(k.last_used)}</span>
                        {k.revoked ? (
                          <button onClick={() => restoreKey(k.license_key)} style={{ background: 'transparent', border: '1px solid #2d6e11', color: '#a3e635', padding: '5px 14px', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Restore</button>
                        ) : (
                          <button onClick={() => setRevokeTarget(k)} style={{ background: 'transparent', border: '1px solid #3f1010', color: '#f87171', padding: '5px 14px', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Revoke</button>
                        )}
                      </div>
                    </div>
                  ))}
                  {filteredKeys.length === 0 && <div style={{ ...card, padding: '40px', textAlign: 'center', color: '#5a5a66' }}>No keys found</div>}
                </div>
              ) : (
              <div style={tableWrap}>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #1a1a1e' }}>
                        {['Key', 'Email', 'Plan', 'Country', 'Credits Left', 'Used', 'Comments', 'Created', 'Last Used', 'Status', 'Actions'].map(h => (
                          <th key={h} style={th}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {pagedKeys.map((k, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #141416', transition: 'background 0.15s' }}
                          onMouseEnter={e => e.currentTarget.style.background = '#111113'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                          <td style={{ padding: '12px 16px', color: '#a3e635', fontSize: 12, whiteSpace: 'nowrap', fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer' }}
                            title="Click to copy" onClick={() => copyKey(k.license_key)}>{k.license_key}</td>
                          <td style={{ padding: '12px 16px', color: '#8a8a99', fontSize: 12 }}>{k.email}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ background: '#1a1a1e', color: '#8a8a99', padding: '3px 10px', borderRadius: 6, fontSize: 11, textTransform: 'uppercase' }}>{k.plan}</span>
                          </td>
                          <td style={{ padding: '12px 16px', fontSize: 13 }}>{k.country ? `${flagEmoji(k.country)} ${k.country.toUpperCase()}` : <span style={{ color: '#3a3a44' }}>—</span>}</td>
                          <td style={{ padding: '12px 16px', color: k.credits_remaining < 50 ? '#f87171' : '#f2f2f2', fontSize: 13, fontWeight: 600 }}>{k.credits_remaining?.toLocaleString()}</td>
                          <td style={{ padding: '12px 16px', color: '#8a8a99', fontSize: 12 }}>{k.credits_used?.toLocaleString()}</td>
                          <td style={{ padding: '12px 16px', color: '#8a8a99', fontSize: 12 }}>{k.success_count?.toLocaleString() || 0}</td>
                          <td style={{ padding: '12px 16px', color: '#5a5a66', fontSize: 12, whiteSpace: 'nowrap' }}>{fmt(k.created_at)}</td>
                          <td style={{ padding: '12px 16px', color: '#5a5a66', fontSize: 12, whiteSpace: 'nowrap' }}>{fmt(k.last_used)}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ background: k.revoked ? 'rgba(248,113,113,0.1)' : 'rgba(163,230,53,0.1)', color: k.revoked ? '#f87171' : '#a3e635', border: `1px solid ${k.revoked ? '#7f1d1d' : '#2d6e11'}`, padding: '3px 10px', borderRadius: 6, fontSize: 11 }}>
                              {k.revoked ? 'revoked' : 'active'}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px', whiteSpace: 'nowrap' }}>
                            {k.revoked ? (
                              <button onClick={() => restoreKey(k.license_key)} style={{ background: 'transparent', border: '1px solid #2d6e11', color: '#a3e635', padding: '4px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Restore</button>
                            ) : (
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
              <Pager page={keysPage} pages={keysPages} onPage={setKeysPage} />
            </>
          )}

          {/* ════ USAGE LOG ════ */}
          {page === 'usage' && (
            <>
              <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                <input placeholder="Search by key or comment..." value={usageSearch} onChange={e => setUsageSearch(e.target.value)}
                  style={{ flex: isMobile ? '1 1 100%' : '1 1 220px', maxWidth: isMobile ? 'none' : 320, background: '#0e0e0e', border: '1px solid #1a1a1e', borderRadius: 8, color: '#f2f2f2', padding: '10px 14px', fontSize: 13 }}
                />
                <div style={{ display: 'flex', gap: 6, flexWrap: 'nowrap', overflowX: 'auto', maxWidth: '100%', paddingBottom: 2 }}>
                  {[['all', 'All'], ['today', 'Today'], ['week', 'This Week'], ['month', 'This Month']].map(([r, label]) => (
                    <Chip key={r} active={usageRange === r} label={label} onClick={() => setUsageRange(r)} />
                  ))}
                </div>
                <span style={{ color: '#5a5a66', fontSize: 12, marginLeft: 'auto' }}>
                  {filteredUsage.length} runs · <span style={{ color: '#a3e635' }}>{usageSuccess} ok</span> · <span style={{ color: '#f87171' }}>{filteredUsage.length - usageSuccess} failed</span>
                </span>
              </div>

              {isMobile ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {pagedUsage.map((row, i) => (
                    <div key={i} style={{ ...card, padding: '14px 16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <span style={{ color: '#5a5a66', fontSize: 11 }}>{fmt(row.created_at)}</span>
                        <span style={{ flexShrink: 0, background: row.status === 'success' ? 'rgba(163,230,53,0.1)' : 'rgba(248,113,113,0.1)', color: row.status === 'success' ? '#a3e635' : '#f87171', border: `1px solid ${row.status === 'success' ? '#2d6e11' : '#7f1d1d'}`, padding: '2px 9px', borderRadius: 6, fontSize: 10 }}>{row.status}</span>
                      </div>
                      <div style={{ color: '#f2f2f2', fontSize: 13, lineHeight: 1.5, marginBottom: 8, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>"{row.comment}"</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <span style={{ color: '#a3e635', fontSize: 10, fontFamily: 'JetBrains Mono, monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.license_key}</span>
                        <a href={row.post_url} target="_blank" rel="noreferrer" style={{ color: '#60a5fa', fontSize: 11, flexShrink: 0 }}>View post →</a>
                      </div>
                    </div>
                  ))}
                  {filteredUsage.length === 0 && <div style={{ ...card, padding: '40px', textAlign: 'center', color: '#5a5a66' }}>No activity in this range</div>}
                </div>
              ) : (
              <div style={tableWrap}>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #1a1a1e' }}>
                        {['Time', 'Key', 'Post', 'Comment', 'Status'].map(h => (
                          <th key={h} style={th}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {pagedUsage.map((row, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #141416' }}>
                          <td style={{ padding: '10px 16px', color: '#5a5a66', fontSize: 12, whiteSpace: 'nowrap' }}>{fmt(row.created_at)}</td>
                          <td style={{ padding: '10px 16px', color: '#a3e635', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}>{row.license_key}</td>
                          <td style={{ padding: '10px 16px', fontSize: 12, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            <a href={row.post_url} target="_blank" rel="noreferrer" style={{ color: '#60a5fa' }}>
                              {(row.post_url || '').replace('https://www.instagram.com/', '').replace(/\/$/, '')}
                            </a>
                          </td>
                          <td style={{ padding: '10px 16px', color: '#f2f2f2', fontSize: 12, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>"{row.comment}"</td>
                          <td style={{ padding: '10px 16px' }}>
                            <span style={{ background: row.status === 'success' ? 'rgba(163,230,53,0.1)' : 'rgba(248,113,113,0.1)', color: row.status === 'success' ? '#a3e635' : '#f87171', border: `1px solid ${row.status === 'success' ? '#2d6e11' : '#7f1d1d'}`, padding: '3px 10px', borderRadius: 6, fontSize: 11 }}>{row.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredUsage.length === 0 && <div style={{ padding: '48px', textAlign: 'center', color: '#5a5a66' }}>No activity in this range</div>}
                </div>
              </div>
              )}
              <Pager page={usagePage} pages={usagePages} onPage={setUsagePage} />
            </>
          )}
        </div>
      </main>

      {/* Create / Add Credits modals */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)', padding: 20 }}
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
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)', padding: 20 }}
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
              This will immediately deactivate the key. The user will no longer be able to use their remaining credits. You can restore it later from the Revoked filter.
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
