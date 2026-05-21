const { Webhook } = require('standardwebhooks')

const SUPABASE_URL = 'https://ymffvmliacufphfdesby.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InltZmZ2bWxpYWN1ZnBoZmRlc2J5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTA4MzQ5MiwiZXhwIjoyMDk0NjU5NDkyfQ.lVCm3ySiKrhmuXKf54IdLXmvop1lak6XyzhdHGU2tpQ'
const RESEND_API_KEY = process.env.RESEND_API_KEY || 're_aryDJQDi_N9AN6eExquBvH1ar3sNVAF87'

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

async function sendEmail(email, key, plan, credits, isTopUp) {
  const planName = plan.charAt(0).toUpperCase() + plan.slice(1)
  const title = isTopUp ? 'Credits added to your account!' : 'Your InstaBot License Key is ready!'
  const subtitle = isTopUp
    ? credits + ' credits have been added to your existing key:'
    : 'Thank you for purchasing InstaBot ' + planName + '. Your license key:'

  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#080808;color:#f2f2f2;border-radius:16px;overflow:hidden">
      <div style="background:#0e0e0e;padding:32px 40px;border-bottom:1px solid #1f1f24">
        <div style="font-size:22px;font-weight:800;margin-bottom:4px">insta<span style="color:#5a5a66">bot</span></div>
      </div>
      <div style="padding:40px">
        <h2 style="font-size:24px;font-weight:800;margin:0 0 12px">${title}</h2>
        <p style="color:#8a8a99;font-size:14px;line-height:1.7;margin:0 0 20px">${subtitle}</p>
        <div style="background:#161618;border:1px solid #2e2e35;border-radius:12px;padding:24px;text-align:center;margin-bottom:28px">
          <div style="font-family:monospace;font-size:24px;letter-spacing:0.12em;color:#a3e635;font-weight:700">${key}</div>
        </div>
        <div style="background:rgba(163,230,53,0.06);border:1px solid rgba(163,230,53,0.15);border-radius:10px;padding:16px 20px;margin-bottom:28px">
          <div style="color:#a3e635;font-size:13px;font-weight:600;margin-bottom:4px">${isTopUp ? 'Added: ' + credits.toLocaleString() + ' credits' : planName + ' Plan'}</div>
          <div style="color:#8a8a99;font-size:13px">Credits never expire. Use them anytime.</div>
        </div>
        <a href="https://instabot-react.vercel.app/dashboard" style="display:block;background:#a3e635;color:#080808;padding:14px;border-radius:10px;text-align:center;font-weight:700;font-size:15px;text-decoration:none">
          Go to Dashboard
        </a>
      </div>
    </div>
  `

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'InstaBot <onboarding@resend.dev>',
      to: email,
      subject: title,
      html: html
    })
  })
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

      await sbPost('license_keys', {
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

      console.log('New key created:', key, 'for', email)
    }

    // Send email
    try {
      await sendEmail(email, key, plan, credits, isTopUp)
      console.log('Email sent to', email)
    } catch (emailErr) {
      console.error('Email failed:', emailErr.message)
    }

    return res.status(200).json({ ok: true, key, isTopUp })

  } catch (err) {
    console.error('Webhook error:', err.message)
    return res.status(400).json({ error: err.message })
  }
}

module.exports.config = { api: { bodyParser: false } }