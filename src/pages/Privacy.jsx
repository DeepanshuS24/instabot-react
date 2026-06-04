import React from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'

const s = {
  section: { marginBottom: 40 },
  h2: { fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 18, marginBottom: 12, color: '#f2f2f2', letterSpacing: '-0.01em' },
  p: { color: '#8a8a99', fontSize: 14, lineHeight: 1.9, marginBottom: 12, fontFamily: 'Inter, sans-serif' },
  li: { color: '#8a8a99', fontSize: 14, lineHeight: 1.9, fontFamily: 'Inter, sans-serif', marginBottom: 6 },
  ul: { paddingLeft: 20, marginBottom: 12 },
  strong: { color: '#d4d4e0' },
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
            Komently ("we", "our", or "us") operates the website komently.in and the Komently Chrome extension. This Privacy Policy explains what personal and sensitive data we collect, how we use it, how it is stored, and how it may be shared. By using Komently, you agree to the practices described in this policy.
          </p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>1. Data Collected by the Chrome Extension</h2>
          <p style={s.p}>The Komently Chrome extension collects and transmits the following data:</p>
          <ul style={s.ul}>
            <li style={s.li}><strong style={s.strong}>Instagram session cookies:</strong> When you click "Read Instagram Session" in the extension, Komently reads your Instagram session cookies from Chrome, including <code style={{ color: '#a3e635', fontSize: 12 }}>sessionid</code>, <code style={{ color: '#a3e635', fontSize: 12 }}>csrftoken</code>, <code style={{ color: '#a3e635', fontSize: 12 }}>ds_user_id</code>, and other Instagram authentication cookies. These are used solely to authenticate and post comments on your behalf. They are never stored on Komently servers.</li>
            <li style={s.li}><strong style={s.strong}>Instagram user ID (ds_user_id):</strong> Read from session cookies and stored locally on your device. Used to identify your trial license and bind your license key to your account.</li>
            <li style={s.li}><strong style={s.strong}>Post queue and comments:</strong> The Instagram post URLs you add to your queue and the comments you write are stored locally on your device using Chrome's built-in storage. This data only leaves your device when a comment run is executed.</li>
            <li style={s.li}><strong style={s.strong}>License key:</strong> Stored locally in Chrome extension storage. Sent to Komently servers to verify your account and deduct credits.</li>
            <li style={s.li}><strong style={s.strong}>Usage data:</strong> When a comment is posted, we record the post URL, comment text, timestamp, and result. This is stored in our database linked to your license key and shown in your Dashboard.</li>
          </ul>
          <p style={s.p}>The extension does not collect browsing history, keystrokes, personal communications, financial information, or any data unrelated to its commenting functionality.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>2. Chrome Extension Permissions</h2>
          <p style={s.p}>The Komently extension requests the following browser permissions and uses them solely for the stated purposes:</p>
          <ul style={s.ul}>
            <li style={s.li}><strong style={s.strong}>Access to instagram.com:</strong> Required to read your session cookies and interact with Instagram to post comments on your behalf.</li>
            <li style={s.li}><strong style={s.strong}>Storage:</strong> Used to save your license key, comment list, queue, settings, and run history locally in your browser.</li>
            <li style={s.li}><strong style={s.strong}>Active tab:</strong> Used to read the current Instagram page URL when you add posts to the queue from the page you are viewing.</li>
            <li style={s.li}><strong style={s.strong}>Cookies (instagram.com):</strong> Required to read your Instagram session cookies when you initiate a comment run.</li>
          </ul>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>3. Data Collected by the Website</h2>
          <p style={s.p}><strong style={s.strong}>Account information:</strong> When you sign up, we collect your email address and (if you use Google login) your name and profile picture provided by Google.</p>
          <p style={s.p}><strong style={s.strong}>Payment information:</strong> Payments are processed by Dodo Payments. We do not store your credit card or payment details. We only receive your email address and the plan you purchased to generate your license key.</p>
          <p style={s.p}><strong style={s.strong}>Contact form:</strong> If you contact us, we collect your name, email address, and message content to respond to your inquiry.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>4. How We Use Your Data</h2>
          <ul style={s.ul}>
            <li style={s.li}>To post comments on Instagram posts on your behalf using your own Instagram session</li>
            <li style={s.li}>To verify your license key and deduct credits when comments are posted</li>
            <li style={s.li}>To display your credit balance and activity history in your Dashboard</li>
            <li style={s.li}>To maintain your comment queue, history, and settings across browser sessions</li>
            <li style={s.li}>To run the daily scheduler and automate comment campaigns at your chosen time</li>
            <li style={s.li}>To create and manage your Komently account</li>
            <li style={s.li}>To process your payment and deliver the correct credit amount</li>
            <li style={s.li}>To respond to your support requests</li>
          </ul>
          <p style={s.p}>We do not sell, rent, or share your personal data with third parties for advertising or marketing purposes.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>5. Data Storage and Security</h2>
          <p style={s.p}>Your account data and activity logs are stored securely in Supabase, a managed cloud database with encryption at rest and in transit. Your license key is stored locally in your browser's extension storage and is only transmitted over HTTPS.</p>
          <p style={s.p}>We retain your account data and usage logs for as long as your account is active. If you request deletion, we will remove your data within 30 days.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>6. Data Sharing</h2>
          <p style={s.p}>We share data only with the following service providers, strictly to operate Komently:</p>
          <ul style={s.ul}>
            <li style={s.li}><strong style={s.strong}>Apify (apify.com):</strong> When you run a comment campaign, your Instagram session cookies, post URLs, and comments are sent to Apify, which processes and posts the comments on Instagram on your behalf. Apify acts as a data processor. Your session cookies are used only to authenticate the request and are not stored by Apify beyond the duration of the run. See <a href="https://apify.com/privacy-policy" target="_blank" rel="noreferrer" style={{ color: '#a3e635' }}>Apify's Privacy Policy</a>.</li>
            <li style={s.li}><strong style={s.strong}>Supabase (supabase.com):</strong> Stores your account data, license keys, credit balances, and activity logs. See <a href="https://supabase.com/privacy" target="_blank" rel="noreferrer" style={{ color: '#a3e635' }}>Supabase's Privacy Policy</a>.</li>
            <li style={s.li}><strong style={s.strong}>Dodo Payments:</strong> Processes payments. They receive your email and payment details. We never see your card number.</li>
            <li style={s.li}><strong style={s.strong}>Google OAuth:</strong> Used if you sign in with Google. We receive only your name, email, and profile picture.</li>
            <li style={s.li}><strong style={s.strong}>Resend:</strong> Used to send contact form reply emails.</li>
            <li style={s.li}><strong style={s.strong}>Vercel:</strong> Hosts the website and API. Processes requests but does not store user data independently.</li>
          </ul>
          <p style={s.p}>No data is sold or shared with advertisers, data brokers, or any party not listed above.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>7. Instagram Disclaimer</h2>
          <p style={s.p}>Komently interacts with Instagram using your active browser session. We do not store your Instagram login credentials or session tokens on our servers. All automation runs locally in your Chrome browser. You are solely responsible for how you use Komently on Instagram. Automation tools may violate Instagram's Terms of Service.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>8. Cookies and Local Storage</h2>
          <p style={s.p}>The Komently website stores your login session in browser local storage to keep you signed in. The extension stores your license key and settings in Chrome extension storage. We do not use advertising cookies or third-party tracking of any kind.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>9. Your Rights</h2>
          <p style={s.p}>You have the right to access, correct, export, or delete the personal data we hold about you at any time. To exercise these rights, contact us via the form at komently.in. We will respond within 30 days.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>10. Children's Privacy</h2>
          <p style={s.p}>Komently is not intended for use by anyone under the age of 13. We do not knowingly collect personal information from children. If you believe a child has provided us with personal information, please contact us and we will delete it immediately.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>11. Changes to This Privacy Policy</h2>
          <p style={s.p}>We may update this Privacy Policy from time to time. When we do, we will update the "Last updated" date at the top of this page. Continued use of Komently after changes constitutes acceptance of the updated policy.</p>
        </div>

        <div style={s.section}>
          <h2 style={s.h2}>12. Contact Us</h2>
          <p style={s.p}>For any questions about this Privacy Policy or your data, contact us at:</p>
          <ul style={s.ul}>
            <li style={s.li}><strong style={s.strong}>Email:</strong> deepanshush24@gmail.com</li>
            <li style={s.li}><strong style={s.strong}>Website:</strong> <a href="https://www.komently.in" style={{ color: '#a3e635', textDecoration: 'none' }}>www.komently.in</a></li>
          </ul>
        </div>

        <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', marginTop: 48, marginBottom: 32 }} />
        <p style={{ color: '#3a3a44', fontSize: 12, fontFamily: 'Inter, sans-serif', textAlign: 'center' }}>© 2026 Komently. All rights reserved.</p>
      </div>
    </div>
  )
}
