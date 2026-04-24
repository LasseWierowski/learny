'use client'

import { useState, useCallback } from 'react'
import Link from 'next/link'
import { Plus, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { FeedContainer } from '@/components/feed/FeedContainer'
import { AddTopicDrawer } from '@/components/topics/AddTopicDrawer'
import { CreationQueueButton } from '@/components/topics/CreationQueueButton'
import { BottomNav } from '@/components/nav/BottomNav'

interface FeedItem {
  id: string
  format: string
  topicTitle: string
  payload: unknown
}

interface FeedClientProps {
  initialItems: FeedItem[]
  hasTopics: boolean
}

export function FeedClient({ initialItems, hasTopics }: FeedClientProps) {
  const [items, setItems] = useState(initialItems)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleInteraction = useCallback((itemId: string, kind: string) => {
    fetch('/api/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId, kind }),
    }).catch(console.error)
  }, [])

  function handleTopicAdded(newItems: FeedItem[]) {
    setItems((prev) => [...newItems, ...prev])
    toast.success('Erste Karten wurden generiert!')
  }

  return (
    <div
      style={{
        height: '100svh',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--cream)',
        fontFamily: 'var(--font-outfit), sans-serif',
        overflow: 'hidden',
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
            radial-gradient(ellipse 70% 50% at 10% 5%, rgba(79,70,229,0.06) 0%, transparent 50%),
            radial-gradient(ellipse 50% 40% at 90% 90%, rgba(232,146,63,0.06) 0%, transparent 50%)
          `,
        }}
      />

      {/* Top header */}
      <header
        style={{
          flexShrink: 0,
          height: 56,
          display: 'flex',
          alignItems: 'center',
          padding: '0 1.25rem',
          borderBottom: '1px solid var(--divider)',
          background: 'rgba(250,248,242,0.85)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          position: 'relative',
          zIndex: 10,
          justifyContent: 'space-between',
        }}
      >
        <Link
          href="/"
          style={{ display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}
        >
          <Sparkles size={14} color="var(--brand)" />
          <span
            style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)', letterSpacing: '-0.01em' }}
          >
            Learny
          </span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <CreationQueueButton />
          <button
            onClick={() => setDrawerOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'var(--brand)',
              color: '#fff',
              border: 'none',
              borderRadius: 'var(--r-pill)',
              padding: '7px 14px',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 3px 10px rgba(79,70,229,0.28)',
              fontFamily: 'var(--font-outfit), sans-serif',
            }}
          >
            <Plus size={14} />
            Thema
          </button>
        </div>
      </header>

      {/* Feed area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          padding: '1.25rem',
          paddingBottom: '4.5rem',
          overflow: 'hidden',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {items.length === 0 ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              padding: '2rem',
            }}
          >
            <Sparkles size={40} color="var(--divider)" />
            <p
              style={{
                fontSize: 15,
                color: 'var(--ink-2)',
                textAlign: 'center',
                lineHeight: 1.6,
                maxWidth: 260,
              }}
            >
              {hasTopics
                ? 'Noch keine Karten generiert.'
                : 'Füge dein erstes Thema hinzu um zu lernen.'}
            </p>
            <button
              onClick={() => setDrawerOpen(true)}
              style={{
                background: 'var(--brand)',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--r-pill)',
                padding: '10px 22px',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'var(--font-outfit), sans-serif',
                boxShadow: '0 3px 10px rgba(79,70,229,0.28)',
              }}
            >
              Thema hinzufügen
            </button>
          </div>
        ) : (
          <FeedContainer items={items} onInteraction={handleInteraction} />
        )}
      </div>

      <AddTopicDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onTopicAdded={handleTopicAdded}
      />

      <BottomNav />
    </div>
  )
}
