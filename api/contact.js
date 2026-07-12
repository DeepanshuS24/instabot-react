module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).end()

  const { name, email, message } = req.body || {}

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'All fields are required.' })
  }

  const esc = s => String(s).replace(/</g, '&lt;').replace(/>/g, '&gt;')

  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#080808;color:#f2f2f2;border-radius:16px;overflow:hidden">
      <div style="background:#0e0e0e;padding:32px 40px;border-bottom:1px solid #1f1f24">
        <div style="font-size:22px;font-weight:800;margin-bottom:4px">Komently &mdash; Contact Form</div>
      </div>
      <div style="padding:40px">
        <p style="color:#8a8a99;font-size:13px;margin:0 0 6px">From</p>
        <p style="font-size:15px;font-weight:700;margin:0 0 4px">${esc(name)}</p>
        <p style="color:#8a8a99;font-size:14px;margin:0 0 28px">${esc(email)}</p>
        <div style="background:#111113;border:1px solid #1f1f24;border-radius:10px;padding:20px;white-space:pre-wrap;font-size:14px;line-height:1.7;color:#d4d4e0">
          ${esc(message)}
        </div>
      </div>
    </div>
  `

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + process.env.RESEND_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'Komently Contact <onboarding@resend.dev>',
      to: process.env.OWNER_EMAIL,
      reply_to: email,
      subject: 'Komently contact form: ' + name,
      html
    })
  })

  if (!r.ok) {
    const err = await r.text()
    console.error('Resend error:', err)
    return res.status(500).json({ error: 'Failed to send. Please try again.' })
  }

  return res.status(200).json({ ok: true })
}
