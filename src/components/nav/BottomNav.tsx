'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Rss, BookOpen, User } from 'lucide-react'

const TABS = [
  { href: '/feed', icon: Rss, label: 'Feed' },
  { href: '/topics', icon: BookOpen, label: 'Themen' },
  { href: '/profile', icon: User, label: 'Profil' },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="md:hidden"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 60,
        background: 'rgba(250,248,242,0.92)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderTop: '1px solid var(--divider)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        zIndex: 50,
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
    >
      {TABS.map(({ href, icon: Icon, label }) => {
        const active = pathname === href || pathname.startsWith(href + '/')
        return (
          <Link
            key={href}
            href={href}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              textDecoration: 'none',
              color: active ? 'var(--brand)' : 'var(--ink-3)',
              transition: 'color 0.15s',
              padding: '6px 24px',
            }}
          >
            <Icon size={21} strokeWidth={active ? 2.2 : 1.8} />
            <span style={{ fontSize: 9, fontWeight: active ? 700 : 400, letterSpacing: '0.04em' }}>
              {label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
