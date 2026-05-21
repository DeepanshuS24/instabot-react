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

async function sendEmail(email, key, plan, credits) {
  const planName = plan.charAt(0).toUpperCase() + plan.slice(1)
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#080808;color:#f2f2f2;border-radius:16px;overflow:hidden">
      <div style="background:#0e0e0e;padding:32px 40px;border-bottom:1px solid #1f1f24">
        <div style="font-size:22px;font-weight:800;margin-bottom:4px">insta<span style="color:#5a5a66">bot</span></div>
        <div style="color:#5a5a66;font-size:13px">Auto Comment Tool</div>
      </div>
      <div style="padding:40px">
        <h2 style="font-size:24px;font-weight:800;margin:0 0 12px">Your license key is ready!</h2>
        <p style="color:#8a8a99;font-size:14px;line-height:1.7;margin:0 0 28px">
          Thank you for purchasing InstaBot ${planName} plan. Here is your license key:
        </p>
        <div style="background:#161618;border:1px solid #2e2e35;border-radius:12px;padding:24px;text-align:center;margin-bottom:28px">
          <div style="font-family:monospace;font-size:24px;letter-spacing:0.12em;color:#a3e635;font-weight:700">${key}</div>
        </div>
        <p style="color:#8a8a99;font-size:14px;margin:0 0 16px">How to activate:</p>
        <ol style="color:#8a8a99;font-size:14px;padding-left:20px;line-height:2.2;margin:0 0 28px">
          <li>Open the InstaBot Chrome extension</li>
          <li>Go to the <strong style="color:#f2f2f2">Dashboard</strong> tab on our website</li>
          <li>Paste your license key and click <strong style="color:#f2f2f2">Activate Key</strong></li>
          <li>Start adding posts and running comments!</li>
        </ol>
        <div style="background:rgba(163,230,53,0.06);border:1px solid rgba(163,230,53,0.15);border-radius:10px;padding:16px 20px;margin-bottom:28px">
          <div style="color:#a3e635;font-size:13px;font-weight:600;margin-bottom:4px">Plan: ${planName}</div>
          <div style="color:#8a8a99;font-size:13px">${credits.toLocaleString()} comments included &bull; Credits never expire</div>
        </div>
        <a href="https://instabot-react.vercel.app/dashboard" style="display:block;background:#a3e635;color:#080808;padding:14px;border-radius:10px;text-align:center;font-weight:700;font-size:15px;text-decoration:none">
          Go to Dashboard
        </a>
      </div>
      <div style="padding:24px 40px;border-top:1px solid #1f1f24;color:#2e2e35;font-size:12px">
        Need help? Email us at contact@instabot.com
      </div>
    </div>
  `

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + RESEND_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'InstaBot <onboarding@resend.dev>',
      to: email,
      subject: 'Your InstaBot License Key - ' + planName + ' Plan',
      html: html
    })
  })

  const result = await r.json()
  console.log('Email result:', JSON.stringify(result))
  return result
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
    const key       = generateKey()

    // Save to Supabase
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

    console.log('Key created:', key, 'for', email, 'plan:', plan)

    // Send email
    await sendEmail(email, key, plan, credits)

    return res.status(200).json({ ok: true })

  } catch (err) {
    console.error('Webhook error:', err.message)
    return res.status(400).json({ error: err.message })
  }
}

module.exports.config = { api: { bodyParser: false } }