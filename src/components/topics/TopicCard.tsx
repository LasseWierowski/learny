'use client'

import { useState } from 'react'
import { Pause, Play, Trash2, BookOpen, Brain, BookMarked, Image } from 'lucide-react'
import { toast } from 'sonner'
import type { UserTopicRow } from '@/lib/db/queries'

const FORMAT_META: Record<string, { icon: typeof BookOpen; color: string; label: string }> = {
  fact_card: { icon: BookOpen, color: 'var(--brand)', label: 'Fakten' },
  quiz: { icon: Brain, color: 'var(--mint)', label: 'Quiz' },
  mini_story: { icon: BookMarked, color: 'var(--amber)', label: 'Geschichten' },
  photo: { icon: Image, color: 'var(--ink-3)', label: 'Fotos' },
}

const PRIORITY_OPTIONS = [
  { value: 0.5, label: 'Niedrig' },
  { value: 1.0, label: 'Normal' },
  { value: 2.0, label: 'Hoch' },
]

interface TopicCardProps {
  topic: UserTopicRow
  onUpdate: (topicId: string, data: { priority?: number; paused?: boolean }) => Promise<void>
  onDelete: (topicId: string) => void
}

export function TopicCard({ topic, onUpdate, onDelete }: TopicCardProps) {
  const [priority, setPriority] = useState(topic.priority ?? 1.0)
  const [paused, setPaused] = useState(topic.paused ?? false)

  const contentTypes = (Array.isArray(topic.contentTypes)
    ? topic.contentTypes
    : ['fact_card', 'quiz', 'mini_story']) as string[]

  const topicId = topic.topicId!

  async function handlePriorityChange(val: number) {
    setPriority(val)
    await onUpdate(topicId, { priority: val })
  }

  async function handlePauseToggle() {
    const next = !paused
    setPaused(next)
    await onUpdate(topicId, { paused: next })
    toast.success(next ? 'Thema pausiert' : 'Thema fortgesetzt')
  }

  return (
    <div
      style={{
        background: 'var(--white)',
        border: '1px solid var(--divider)',
        borderRadius: 16,
        padding: '1rem',
        opacity: paused ? 0.6 : 1,
        transition: 'opacity 0.2s',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: 10,
          gap: 8,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: 'var(--ink)',
              margin: 0,
              marginBottom: 4,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {topic.title}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            {topic.parentCategory && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: 'var(--brand)',
                  background: 'var(--brand-soft)',
                  padding: '2px 7px',
                  borderRadius: 'var(--r-pill)',
                  letterSpacing: '0.04em',
                }}
              >
                {topic.parentCategory}
              </span>
            )}
            {topic.itemCount != null && topic.itemCount > 0 && (
              <span style={{ fontSize: 11, color: 'var(--ink-3)' }}>{topic.itemCount} Karten</span>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          <button
            onClick={handlePauseToggle}
            title={paused ? 'Fortsetzen' : 'Pausieren'}
            style={{
              background: 'var(--cream)',
              border: '1px solid var(--divider)',
              borderRadius: 8,
              padding: '5px 9px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {paused ? (
              <Play size={13} color="var(--mint)" />
            ) : (
              <Pause size={13} color="var(--ink-3)" />
            )}
          </button>
          <button
            onClick={() => onDelete(topicId)}
            title="Thema entfernen"
            style={{
              background: 'var(--cream)',
              border: '1px solid var(--divider)',
              borderRadius: 8,
              padding: '5px 9px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Trash2 size={13} color="#ef4444" />
          </button>
        </div>
      </div>

      {/* Content type pills */}
      <div style={{ display: 'flex', gap: 5, marginBottom: 12, flexWrap: 'wrap' }}>
        {contentTypes.map((type) => {
          const meta = FORMAT_META[type]
          if (!meta) return null
          const Icon = meta.icon
          return (
            <span
              key={type}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 10,
                fontWeight: 500,
                color: meta.color,
                background: 'var(--cream)',
                padding: '3px 8px',
                borderRadius: 'var(--r-pill)',
                border: '1px solid var(--divider)',
              }}
            >
              <Icon size={10} />
              {meta.label}
            </span>
          )
        })}
      </div>

      {/* Priority */}
      <div style={{ display: 'flex', gap: 4 }}>
        {PRIORITY_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => handlePriorityChange(opt.value)}
            style={{
              flex: 1,
              fontSize: 11,
              fontWeight: 500,
              padding: '6px 0',
              borderRadius: 8,
              border: `1.5px solid ${priority === opt.value ? 'var(--brand)' : 'var(--divider)'}`,
              background: priority === opt.value ? 'var(--brand-soft)' : 'var(--cream)',
              color: priority === opt.value ? 'var(--brand)' : 'var(--ink-3)',
              cursor: 'pointer',
              transition: 'all 0.15s',
              fontFamily: 'var(--font-outfit), sans-serif',
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
