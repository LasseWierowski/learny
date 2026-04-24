import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getUserSavedItems, getUser } from '@/lib/db/queries'
import { User, Bookmark, Settings } from 'lucide-react'
import { SignOutButton } from './SignOutButton'

const FORMAT_META: Record<string, { label: string; color: string }> = {
  fact_card: { label: 'Fakt', color: 'var(--brand)' },
  quiz: { label: 'Quiz', color: 'var(--mint)' },
  mini_story: { label: 'Geschichte', color: 'var(--amber)' },
}

function getPreview(payload: unknown): string {
  const p = payload as Record<string, unknown>
  const text = (p?.hook || p?.question || p?.title || '') as string
  return text.slice(0, 90) + (text.length > 90 ? '…' : '')
}

export default async function ProfilePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const [savedItems, userData] = await Promise.all([
    getUserSavedItems(user.id).catch(() => []),
    getUser(user.id).catch(() => null),
  ])

  return (
    <div
      style={{
        minHeight: '100svh',
        background: 'var(--cream)',
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
    >
      {/* Header */}
      <header
        style={{
          height: 56,
          display: 'flex',
          alignItems: 'center',
          padding: '0 1.25rem',
          borderBottom: '1px solid var(--divider)',
          background: 'rgba(250,248,242,0.85)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>Profil</span>
      </header>

      <div style={{ padding: '1.25rem', maxWidth: 480, margin: '0 auto' }}>
        {/* User card */}
        <div
          style={{
            background: 'var(--white)',
            border: '1px solid var(--divider)',
            borderRadius: 20,
            padding: '1.25rem',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: 'var(--brand-soft)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <User size={22} color="var(--brand)" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: 'var(--ink)',
                margin: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user.email}
            </p>
            {userData?.streakCount != null && userData.streakCount > 0 && (
              <p style={{ fontSize: 12, color: 'var(--ink-3)', margin: '3px 0 0' }}>
                🔥 {userData.streakCount} Tage Streak
              </p>
            )}
          </div>
        </div>

        {/* Saved items */}
        <section style={{ marginBottom: '1.25rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              marginBottom: 12,
            }}
          >
            <Bookmark size={15} color="var(--brand)" />
            <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)', margin: 0 }}>
              Gespeicherte Karten
            </h2>
            {savedItems.length > 0 && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--brand)',
                  background: 'var(--brand-soft)',
                  padding: '2px 7px',
                  borderRadius: 'var(--r-pill)',
                }}
              >
                {savedItems.length}
              </span>
            )}
          </div>

          {savedItems.length === 0 ? (
            <div
              style={{
                background: 'var(--white)',
                border: '1px solid var(--divider)',
                borderRadius: 16,
                padding: '2rem',
                textAlign: 'center',
              }}
            >
              <Bookmark size={28} color="var(--divider)" style={{ marginBottom: 10 }} />
              <p style={{ fontSize: 13, color: 'var(--ink-3)', lineHeight: 1.6, margin: 0 }}>
                Noch nichts gespeichert. Tippe auf 🔖 in einer Karte.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {savedItems.map((item) => {
                const meta = FORMAT_META[item.format] ?? FORMAT_META.fact_card
                const preview = getPreview(item.payload)
                return (
                  <div
                    key={item.id}
                    style={{
                      background: 'var(--white)',
                      border: '1px solid var(--divider)',
                      borderRadius: 14,
                      padding: '12px 14px',
                    }}
                  >
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}
                    >
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          color: meta.color,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                        }}
                      >
                        {meta.label}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--ink-3)' }}>· {item.topicTitle}</span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--ink-2)', margin: 0, lineHeight: 1.55 }}>
                      {preview}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Account actions */}
        <section>
          <div
            style={{
              background: 'var(--white)',
              border: '1px solid var(--divider)',
              borderRadius: 16,
              overflow: 'hidden',
            }}
          >
            <Link
              href="/settings"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 16px',
                borderBottom: '1px solid var(--divider)',
                textDecoration: 'none',
                color: 'var(--ink)',
              }}
            >
              <Settings size={15} color="var(--ink-2)" />
              <span style={{ fontSize: 14 }}>Einstellungen</span>
            </Link>
            <SignOutButton />
          </div>
        </section>
      </div>
    </div>
  )
}
