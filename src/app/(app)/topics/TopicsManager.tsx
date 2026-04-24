'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, BookOpen } from 'lucide-react'
import { toast } from 'sonner'
import { TopicCard } from '@/components/topics/TopicCard'
import { AddTopicDrawer } from '@/components/topics/AddTopicDrawer'
import { CreationQueueButton } from '@/components/topics/CreationQueueButton'
import type { UserTopicRow } from '@/lib/db/queries'

interface TopicsManagerProps {
  initialTopics: UserTopicRow[]
}

export function TopicsManager({ initialTopics }: TopicsManagerProps) {
  const [topics, setTopics] = useState(initialTopics)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const router = useRouter()

  async function handleUpdate(topicId: string, data: { priority?: number; paused?: boolean }) {
    setTopics((prev) =>
      prev.map((t) => (t.topicId === topicId ? { ...t, ...data } : t))
    )
    try {
      await fetch(`/api/topics/${topicId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
    } catch {
      toast.error('Fehler beim Aktualisieren')
    }
  }

  async function handleDelete(topicId: string) {
    if (!confirm('Thema wirklich aus deinem Feed entfernen?')) return
    setTopics((prev) => prev.filter((t) => t.topicId !== topicId))
    try {
      await fetch(`/api/topics/${topicId}`, { method: 'DELETE' })
      toast.success('Thema entfernt')
    } catch {
      toast.error('Fehler beim Entfernen')
    }
  }

  function handleTopicAdded() {
    router.refresh()
  }

  // Group by parentCategory
  const grouped = topics.reduce<Record<string, UserTopicRow[]>>((acc, t) => {
    const cat = t.parentCategory ?? 'Allgemein'
    acc[cat] = acc[cat] ?? []
    acc[cat].push(t)
    return acc
  }, {})

  return (
    <div style={{ fontFamily: 'var(--font-outfit), sans-serif' }}>
      {/* Header */}
      <header
        style={{
          height: 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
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
        <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>Meine Themen</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <CreationQueueButton />
          <button
            onClick={() => setDrawerOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              background: 'var(--brand)',
              color: '#fff',
              border: 'none',
              borderRadius: 'var(--r-pill)',
              padding: '6px 12px',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'var(--font-outfit), sans-serif',
            }}
          >
            <Plus size={13} />
            Hinzufügen
          </button>
        </div>
      </header>

      {/* Content */}
      <div style={{ padding: '1.25rem', maxWidth: 640, margin: '0 auto' }}>
        {topics.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '4rem 2rem',
              gap: 16,
              textAlign: 'center',
            }}
          >
            <BookOpen size={40} color="var(--divider)" />
            <p style={{ fontSize: 15, color: 'var(--ink-2)', lineHeight: 1.6, maxWidth: 260 }}>
              Noch keine Themen. Tippe auf + um dein erstes Thema hinzuzufügen.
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
              }}
            >
              Thema hinzufügen
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {Object.entries(grouped).map(([category, catTopics]) => (
              <section key={category}>
                <h2
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'var(--ink-3)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    margin: '0 0 10px',
                  }}
                >
                  {category}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {catTopics.map((topic) => (
                    <TopicCard
                      key={topic.topicId}
                      topic={topic}
                      onUpdate={handleUpdate}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <AddTopicDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onTopicAdded={handleTopicAdded}
      />
    </div>
  )
}
