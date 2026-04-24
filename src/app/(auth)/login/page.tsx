'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Mail, ArrowLeft, Sparkles, CheckCircle } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/api/auth/callback` },
    })
    if (error) setError(error.message)
    else setSent(true)
    setLoading(false)
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--cream)',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'var(--font-outfit), sans-serif',
        position: 'relative',
      }}
    >
      {/* Ambient gradient */}
      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          background: `
            radial-gradient(ellipse 80% 60% at 20% 10%, rgba(79,70,229,0.09) 0%, transparent 55%),
            radial-gradient(ellipse 60% 50% at 80% 90%, rgba(232,146,63,0.08) 0%, transparent 55%)
          `,
        }}
      />

      {/* Back link */}
      <div style={{ padding: '1.25rem 1.5rem', position: 'relative', zIndex: 1 }}>
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 14,
            color: 'var(--ink-2)',
            textDecoration: 'none',
          }}
        >
          <ArrowLeft size={15} />
          Back
        </Link>
      </div>

      {/* Center card */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 1.5rem',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 420,
            background: 'var(--white)',
            borderRadius: 28,
            padding: '2.5rem',
            boxShadow: '0 8px 40px rgba(79,70,229,0.10), 0 2px 8px rgba(26,22,40,0.06)',
            border: '1px solid var(--divider)',
          }}
        >
          {sent ? (
            /* Sent state */
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: 'var(--mint-soft)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.25rem',
                }}
              >
                <CheckCircle size={24} color="var(--mint)" />
              </div>
              <h2
                className="font-display"
                style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--ink)', marginBottom: 10 }}
              >
                Check your inbox
              </h2>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.7, color: 'var(--ink-2)', marginBottom: '1.5rem' }}>
                We sent a magic link to{' '}
                <strong style={{ color: 'var(--ink)' }}>{email}</strong>.
                Click it to sign in — no password needed.
              </p>
              <button
                onClick={() => setSent(false)}
                style={{ fontSize: 13, color: 'var(--ink-3)', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                Wrong email? Go back
              </button>
            </div>
          ) : (
            /* Login form */
            <>
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: '1rem' }}>
                  <Sparkles size={14} color="var(--brand)" />
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: 'var(--brand)',
                    }}
                  >
                    Learny
                  </span>
                </div>
                <h1
                  className="font-display"
                  style={{
                    fontSize: '1.75rem',
                    fontWeight: 700,
                    color: 'var(--ink)',
                    lineHeight: 1.2,
                    marginBottom: 8,
                  }}
                >
                  Sign in to Learny
                </h1>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-2)', lineHeight: 1.6 }}>
                  Enter your email and we'll send you a magic link — no password required.
                </p>
              </div>

              <form onSubmit={handleMagicLink} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={15}
                    color="var(--ink-3)"
                    style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      fontSize: '0.9rem',
                      padding: '12px 14px 12px 38px',
                      borderRadius: 12,
                      border: '1.5px solid var(--divider)',
                      background: 'var(--cream)',
                      color: 'var(--ink)',
                      outline: 'none',
                      transition: 'border-color 0.15s',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = 'var(--brand)')}
                    onBlur={(e) => (e.target.style.borderColor = 'var(--divider)')}
                  />
                </div>

                {error && (
                  <p style={{ fontSize: 13, color: 'var(--coral)' }}>{error}</p>
                )}

                <button
                  type="submit"
                  disabled={loading || !email}
                  style={{
                    width: '100%',
                    padding: '13px',
                    borderRadius: 12,
                    border: 'none',
                    background: email && !loading ? 'var(--brand)' : 'var(--cream-2)',
                    color: email && !loading ? '#fff' : 'var(--ink-3)',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    cursor: email && !loading ? 'pointer' : 'not-allowed',
                    transition: 'all 0.15s',
                    boxShadow: email && !loading ? '0 3px 14px rgba(79,70,229,0.30)' : 'none',
                  }}
                >
                  {loading ? 'Sending…' : 'Send magic link'}
                </button>
              </form>

              <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: 12, color: 'var(--ink-3)' }}>
                No account? Just type your email — we'll create one automatically.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
