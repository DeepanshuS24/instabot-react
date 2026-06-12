const { Webhook } = require('standardwebhooks')

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://ymffvmliacufphfdesby.supabase.co'
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY

const PRODUCT_PLAN_MAP = {
  'pdt_0Nfprw3UCpLjRLEXKt6R8': 'starter',
  'pdt_0Nfpuqo4G1HgmvYmGgT2D': 'growth',
  'pdt_0Nfpv31HTYXtpJrMpJJ52': 'pro',
}
const PLAN_CREDITS = { starter: 1000, growth: 5000, pro: 10000 }

function generateKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  const seg = () => Array.from({length:4}, () => chars[Math.floor(Math.random()*chars.length)]).join('')
  return 'IBK-' + seg() + '-' + seg() + '-' + seg()
}

async function sbGet(table, params) {
  let url = SUPABASE_URL + '/rest/v1/' + table + '?'
  url += Object.entries(params).map(([k,v]) => k + '=' + encodeURIComponent(v)).join('&')
  const r = await fetch(url, {
    headers: {
      'apikey': SUPABASE_KEY,
      'Authorization': 'Bearer ' + SUPABASE_KEY
    }
  })
  return r.json()
}

async function sbPost(table, data) {
  const r = await fetch(SUPABASE_URL + '/rest/v1/' + table, {
    method: 'POST',
    headers: {
      'apikey': SUPABASE_KEY,
      'Authorization': 'Bearer ' + SUPABASE_KEY,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    },
    body: JSON.stringify(data)
  })
  return r.json()
}

async function sbPatch(table, matchParams, data) {
  let url = SUPABASE_URL + '/rest/v1/' + table + '?'
  url += Object.entries(matchParams).map(([k,v]) => k + '=' + encodeURIComponent(v)).join('&')
  const r = await fetch(url, {
    method: 'PATCH',
    headers: {
      'apikey': SUPABASE_KEY,
      'Authorization': 'Bearer ' + SUPABASE_KEY,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    },
    body: JSON.stringify(data)
  })
  return r.json()
}

async function getRawBody(req) {
  return new Promise((resolve, reject) => {
    let body = ''
    req.on('data', chunk => { body += chunk.toString() })
    req.on('end', () => resolve(body))
    req.on('error', reject)
  })
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  try {
    const wh = new Webhook(process.env.DODO_WEBHOOK_SECRET)
    const rawBody = await getRawBody(req)

    await wh.verify(rawBody, {
      'webhook-id':        req.headers['webhook-id'] || '',
      'webhook-signature': req.headers['webhook-signature'] || '',
      'webhook-timestamp': req.headers['webhook-timestamp'] || '',
    })

    const payload = JSON.parse(rawBody)
    console.log('Webhook received:', payload.type)

    if (payload.type !== 'payment.succeeded') {
      return res.status(200).json({ received: true })
    }

    const payment   = payload.data
    const email     = payment.customer?.email
    const productId = payment.product_cart?.[0]?.product_id
    const plan      = PRODUCT_PLAN_MAP[productId] || 'starter'
    const credits   = PLAN_CREDITS[plan]
    const country   = payment.billing?.country || null

    // Check if user already has an existing key
    const existing = await sbGet('license_keys', {
      'email':   'eq.' + email,
      'revoked': 'eq.false',
      'order':   'created_at.asc',
      'limit':   '1',
      'select':  'license_key,credits_remaining,credits_total,plan'
    })

    let key
    let isTopUp = false

    if (existing && existing.length > 0) {
      // User already has a key — TOP UP: add credits to existing key
      const cur = existing[0]
      key = cur.license_key
      isTopUp = true

      await sbPatch('license_keys', { 'license_key': 'eq.' + key }, {
        credits_remaining: cur.credits_remaining + credits,
        credits_total:     cur.credits_total + credits,
        plan:              plan, // update to latest plan
        last_used:         new Date().toISOString()
      })

      console.log('Top up:', credits, 'credits added to', key, 'for', email)
    } else {
      // New user — create fresh key
      key = generateKey()

      const row = {
        license_key:       key,
        email:             email,
        plan:              plan,
        credits_total:     credits,
        credits_remaining: credits,
        credits_used:      0,
        success_count:     0,
        revoked:           false,
        created_at:        new Date().toISOString()
      }

      // Include billing country; if the column doesn't exist yet, retry without it
      let result = await sbPost('license_keys', country ? { ...row, country } : row)
      if (result?.code && country) {
        result = await sbPost('license_keys', row)
      }

      console.log('New key created:', key, 'for', email, country ? '(' + country + ')' : '')
    }

    // Record the purchase for real revenue tracking (top-ups included).
    // Never let this block key delivery — log and continue on failure.
    try {
      const PLAN_PRICES = { starter: 12, growth: 49, pro: 99 }
      await sbPost('purchases', {
        email,
        license_key: key,
        plan,
        amount: PLAN_PRICES[plan] || 0,
        country: country,
        payment_id: payment.payment_id || null,
        is_topup: isTopUp,
        created_at: new Date().toISOString()
      })
    } catch (e) {
      console.error('Purchase record failed (non-fatal):', e.message)
    }

    return res.status(200).json({ ok: true, key, isTopUp })

  } catch (err) {
    console.error('Webhook error:', err.message)
    return res.status(400).json({ error: err.message })
  }
}

module.exports.config = { api: { bodyParser: false } }