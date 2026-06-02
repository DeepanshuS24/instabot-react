import React from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'

const s = {
  section: { marginBottom: 40 },
  h2: { fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 18, marginBottom: 12, color: '#f2f2f2', letterSpacing: '-0.01em' },
  p: { color: '#8a8a99', fontSize: 14, lineHeight: 1.9, marginBottom: 12, fontFamily: 'Inter, sans-serif' },
  li: { color: '#8a8a99', fontSize: 14, lineHeight: 1.9, fontFamily: 'Inter, sans-serif', marginBottom: 6 },
  ul: { paddingLeft: 20, marginBottom: 12 },
}

export default function Privacy() {
  return (
    <div style={{ minHeight: '100vh', background: '#080808' }}>
      <Navbar />

      <div style={{ maxWidth: 740, margin: '0 auto', padding: '120px 24px 80px', position: 'relative', zIndex: 1 }}>

        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: '#6a6a77', fontSize: 13, textDecoration: 'none', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500, marginBottom: 40, transition: 'color 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.color = '#f2f2f2' }}
          onMouseLeave={e => { e.currentTarget.style.color = '#6a6a77' }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back to Home
        </Link>

        <div style={{ marginBottom: 48 }}>
          <div style={{ display: 'inline-block', background: 'rgba(163,230,53,0.08)', border: '1px solid rgba(163,230,53,0.16)', borderRadius: 100, padding: '4px 14px', fontSize: 11, color: '#a3e635', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 20 }}>Legal</div>
          <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 800, fontSize: 'clamp(28px, 5vw, 42px)', letterSpacing: '-0.03em', marginBottom: 16 }}>Privacy Policy</h1>
          <p style={{ color: '#5a5a66', fontSize: 13, fontFamily: 'Inter, sans-serif' }}>Last updated: June 2026</p>
        </div>

        <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', marginBottom: 40 }} />

        <div style={s.section}>
          <p style={s.p}>
            Komently ("we", "our", or "us") operates the website komently.in and the Komently Chrome extension. This Privacy Policy explains what information we collect, how we use it, and your rights regarding that information. By using Komently, you agree to the practices described in this policy.
          </p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>1. Information We Collect</h2>
          <p style={s.p}><strong style={{ color: '#d4d4e0' }}>Account information:</strong> When you sign up, we collect your email address and (if you use Google login) your name and profile picture provided by Google.</p>
          <p style={s.p}><strong style={{ color: '#d4d4e0' }}>Payment information:</strong> Payments are processed by Dodo Payments. We do not store your credit card or payment details. We only receive your email address and the plan you purchased to generate your license key.</p>
          <p style={s.p}><strong style={{ color: '#d4d4e0' }}>Usage data:</strong> When the extension posts a comment, we log the post URL, the comment text, the result (success or failure), and a timestamp. This is linked to your license key and shown in your Dashboard.</p>
          <p style={s.p}><strong style={{ color: '#d4d4e0' }}>Contact form:</strong> If you contact us through our contact form, we collect your name, email address, and message content.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>2. How We Use Your Information</h2>
          <ul style={s.ul}>
            <li style={s.li}>To create and manage your Komently account and license key</li>
            <li style={s.li}>To display your credit balance and activity history in your Dashboard</li>
            <li style={s.li}>To process your payment and deliver the correct credit amount</li>
            <li style={s.li}>To respond to your support requests and contact form submissions</li>
            <li style={s.li}>To maintain the security and reliability of our service</li>
          </ul>
          <p style={s.p}>We do not sell, rent, or share your personal information with third parties for marketing purposes.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>3. Third-Party Services</h2>
          <p style={s.p}>Komently uses the following third-party services to operate:</p>
          <ul style={s.ul}>
            <li style={s.li}><strong style={{ color: '#d4d4e0' }}>Supabase</strong> — our database and authentication provider. Your account data and usage logs are stored securely on Supabase.</li>
            <li style={s.li}><strong style={{ color: '#d4d4e0' }}>Dodo Payments</strong> — handles all payment processing. We never see or store your card details.</li>
            <li style={s.li}><strong style={{ color: '#d4d4e0' }}>Google OAuth</strong> — used if you choose to sign in with Google. We only receive your name, email, and profile picture.</li>
            <li style={s.li}><strong style={{ color: '#d4d4e0' }}>Resend</strong> — used to send emails when you submit our contact form.</li>
            <li style={s.li}><strong style={{ color: '#d4d4e0' }}>Vercel</strong> — hosts our website and serverless API functions.</li>
          </ul>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>4. Instagram and Automation Disclaimer</h2>
          <p style={s.p}>Komently automates comment posting on Instagram using your active browser session. We do not store your Instagram credentials, passwords, or session tokens on our servers. All automation runs locally inside your Chrome browser via the extension.</p>
          <p style={s.p}>You are solely responsible for how you use Komently on Instagram. Using automation tools may violate Instagram's Terms of Service. We recommend using human-like delays and reasonable usage volumes to protect your account.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>5. Data Retention</h2>
          <p style={s.p}>We retain your account data and usage logs for as long as your account is active. If you wish to have your data deleted, contact us at the email below and we will remove it within 30 days.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>6. Cookies and Local Storage</h2>
          <p style={s.p}>Komently's website stores your login session in your browser's local storage to keep you signed in. We do not use tracking cookies or advertising cookies of any kind.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>7. Your Rights</h2>
          <p style={s.p}>You have the right to access, correct, or delete the personal data we hold about you. To exercise any of these rights, contact us using the details below. We will respond within 30 days.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>8. Changes to This Policy</h2>
          <p style={s.p}>We may update this Privacy Policy from time to time. When we do, we will update the "Last updated" date at the top of this page. Continued use of Komently after changes means you accept the updated policy.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>9. Contact Us</h2>
          <p style={s.p}>If you have any questions about this Privacy Policy or your data, reach out to us through the contact form on our website at <a href="https://komently.in" style={{ color: '#a3e635', textDecoration: 'none' }}>komently.in</a>.</p>
        </div>

        <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', marginTop: 48, marginBottom: 32 }} />
        <p style={{ color: '#3a3a44', fontSize: 12, fontFamily: 'Inter, sans-serif', textAlign: 'center' }}>© 2026 Komently. All rights reserved.</p>
      </div>
    </div>
  )
}
