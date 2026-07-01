const SUPABASE_URL = process.env.SUPABASE_URL || 'https://ymffvmliacufphfdesby.supabase.co'
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY
const ADMIN_SECRET = process.env.ADMIN_SECRET

const PLAN_CREDITS = { starter: 1000, growth: 5000, pro: 10000 }

function sbHeaders(range) {
  const h = {
    'apikey': SUPABASE_KEY,
    'Authorization': 'Bearer ' + SUPABASE_KEY,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation',
  }
  if (range) h['Range'] = range
  return h
}

function sbGetHeaders() {
  return { ...sbHeaders(), 'Range': '0-4999', 'Range-Unit': 'items' }
}

async function sbGet(table, params) {
  const qs = Object.entries(params).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&')
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${qs}`, { headers: sbGetHeaders() })
  return r.json()
}

async function sbPost(table, data) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST', headers: sbHeaders(), body: JSON.stringify(data)
  })
  return r.json()
}

async function sbPatch(table, params, data) {
  const qs = Object.entries(params).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&')
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${qs}`, {
    method: 'PATCH', headers: sbHeaders(), body: JSON.stringify(data)
  })
  return r.json()
}

function generateKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  return 'IBK-' + seg() + '-' + seg() + '-' + seg()
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).end()

  const { password, action, ...params } = req.body || {}

  // Verify admin password server-side
  if (!password || password !== ADMIN_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    switch (action) {

      case 'list': {
        const keys = await sbGet('license_keys', {
          'order': 'created_at.desc',
          'limit': '5000',
          'select': '*'
        })
        const usage = await sbGet('usage_log', {
          'order': 'created_at.desc',
          'limit': '5000',
          'select': 'created_at,license_key,post_url,comment,status'
        })
        // Real payments recorded by the webhook (table may not exist yet — treat errors as empty)
        let purchases = await sbGet('purchases', {
          'order': 'created_at.desc',
          'limit': '5000',
          'select': '*'
        })
        if (!Array.isArray(purchases)) purchases = []
        return res.status(200).json({ keys: keys || [], usage: usage || [], purchases })
      }

      case 'create': {
        const { email, plan = 'starter', credits: rawCredits, key: customKey } = params
        if (!email) return res.status(400).json({ error: 'email required' })
        const credits = parseInt(rawCredits) || PLAN_CREDITS[plan] || 1000
        const key = customKey || generateKey()
        const result = await sbPost('license_keys', {
          license_key: key, email, plan,
          credits_total: credits, credits_remaining: credits,
          credits_used: 0, success_count: 0, revoked: false,
          created_at: new Date().toISOString()
        })
        if (result?.code) return res.status(400).json({ error: result.message || 'Create failed' })
        return res.status(200).json({ ok: true, key })
      }

      case 'add-credits': {
        const { key, credits: addStr, currentRemaining, currentTotal } = params
        if (!key) return res.status(400).json({ error: 'key required' })
        const add = parseInt(addStr)
        if (!add) return res.status(400).json({ error: 'credits required' })
        await sbPatch('license_keys', { 'license_key': 'eq.' + key }, {
          credits_remaining: currentRemaining + add,
          credits_total: currentTotal + add
        })
        return res.status(200).json({ ok: true })
      }

      case 'revoke': {
        const { key } = params
        if (!key) return res.status(400).json({ error: 'key required' })
        await sbPatch('license_keys', { 'license_key': 'eq.' + key }, { revoked: true })
        return res.status(200).json({ ok: true })
      }

      case 'unrevoke': {
        const { key } = params
        if (!key) return res.status(400).json({ error: 'key required' })
        await sbPatch('license_keys', { 'license_key': 'eq.' + key }, { revoked: false })
        return res.status(200).json({ ok: true })
      }

      default:
        return res.status(400).json({ error: 'unknown action' })
    }
  } catch (err) {
    console.error('Admin error:', err)
    return res.status(500).json({ error: 'Server error' })
  }
}
