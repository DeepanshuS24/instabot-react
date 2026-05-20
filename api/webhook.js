import { Webhook } from 'standardwebhooks'

const SUPABASE_URL = 'https://ymffvmliacufphfdesby.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InltZmZ2bWxpYWN1ZnBoZmRlc2J5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTA4MzQ5MiwiZXhwIjoyMDk0NjU5NDkyfQ.lVCm3ySiKrhmuXKf54IdLXmvop1lak6XyzhdHGU2tpQ'

const PRODUCT_PLAN_MAP = {
  'pdt_0NfGSMDhAo4sgYSdCoZWN': 'starter',
  'pdt_0NfGWDDQWOBZ9k25c5ak8': 'growth',
  'pdt_0NfGWVtMvoqOkpDaEpJpq': 'pro',
}
const PLAN_CREDITS = { starter: 650, growth: 3000, pro: 10000 }

function generateKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  const seg = () => Array.from({length:4}, () => chars[Math.floor(Math.random()*chars.length)]).join('')
  return 'IBK-' + seg() + '-' + seg() + '-' + seg()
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

export default async function handler(req, res) {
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
    const name      = payment.customer?.name || ''
    const productId = payment.product_cart?.[0]?.product_id
    const plan      = PRODUCT_PLAN_MAP[productId] || 'starter'
    const credits   = PLAN_CREDITS[plan]
    const key       = generateKey()

    const result = await sbPost('license_keys', {
      license_key:       key,
      email:             email,
      plan:              plan,
      credits_total:     credits,
      credits_remaining: credits,
      credits_used:      0,
      success_count:     0,
      revoked:           false,
      created_at:        new Date().toISOString()
    })

    console.log('License key created:', key, 'for', email, 'plan:', plan)
    console.log('Supabase result:', JSON.stringify(result))

    return res.status(200).json({ ok: true, key })

  } catch (err) {
    console.error('Webhook error:', err.message)
    return res.status(400).json({ error: err.message })
  }
}

async function getRawBody(req) {
  return new Promise((resolve, reject) => {
    let body = ''
    req.on('data', chunk => { body += chunk.toString() })
    req.on('end', () => resolve(body))
    req.on('error', reject)
  })
}

export const config = { api: { bodyParser: false } }