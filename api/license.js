const SUPABASE_URL = process.env.SUPABASE_URL || 'https://ymffvmliacufphfdesby.supabase.co'
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY

function sbHeaders() {
  return {
    'apikey': SUPABASE_KEY,
    'Authorization': 'Bearer ' + SUPABASE_KEY,
    'Content-Type': 'application/json'
  }
}

async function sbGet(table, params) {
  const qs = Object.entries(params).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&')
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${qs}`, { headers: sbHeaders() })
  return r.json()
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).end()

  const { email, keyOnly } = req.body || {}
  if (!email) return res.status(400).json({ error: 'email required' })

  const keys = await sbGet('license_keys', {
    'email':   'eq.' + email,
    'revoked': 'eq.false',
    'order':   'created_at.desc',
    'limit':   '1',
    'select':  'license_key,email,plan,credits_remaining,credits_total,credits_used,success_count,last_used,revoked'
  })

  if (!keys || !keys.length) return res.status(200).json({ found: false })

  const license = keys[0]

  // keyOnly mode — used by Success page, skips usage log fetch
  if (keyOnly) return res.status(200).json({ found: true, license })

  const usage = await sbGet('usage_log', {
    'license_key': 'eq.' + license.license_key,
    'order':       'created_at.desc',
    'limit':       '50',
    'select':      'created_at,post_url,comment,status'
  })

  return res.status(200).json({ found: true, license, usage: usage || [] })
}
