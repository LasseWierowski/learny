'use client'

import { Info } from 'lucide-react'

interface StoryCardPayload {
  title: string
  story: string
  historical_accuracy_notes?: string[]
  themes: string[]
}

interface StoryCardProps {
  payload: StoryCardPayload
  topicTitle: string
}

export function StoryCard({ payload, topicTitle }: StoryCardProps) {
  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem',
        background: 'var(--white)',
        borderRadius: 20,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'auto' }}>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '0.10em',
            textTransform: 'uppercase',
            color: 'var(--amber)',
          }}
        >
          {topicTitle}
        </span>
        <span
          style={{
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            color: 'var(--amber)',
            background: 'var(--amber-soft)',
            padding: '3px 9px',
            borderRadius: 'var(--r-pill)',
          }}
        >
          Story
        </span>
      </div>

      {/* Story content */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: '0.75rem',
          padding: '1rem 0',
          overflowY: 'auto',
        }}
      >
        <h2
          className="font-display"
          style={{ fontSize: 'clamp(1.1rem, 2vw, 1.35rem)', fontWeight: 700, color: 'var(--ink)', lineHeight: 1.3 }}
        >
          {payload.title}
        </h2>
        <p
          className="font-display"
          style={{
            fontSize: '0.9rem',
            lineHeight: 1.8,
            color: 'var(--ink-2)',
            fontStyle: 'italic',
          }}
        >
          {payload.story}
        </p>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {payload.historical_accuracy_notes?.length ? (
          <div style={{ borderTop: '1px solid var(--divider)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {payload.historical_accuracy_notes.map((note, i) => (
              <p key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 11, color: 'var(--ink-3)' }}>
                <Info size={11} color="var(--amber)" style={{ flexShrink: 0, marginTop: 1 }} />
                {note}
              </p>
            ))}
          </div>
        ) : null}
        {payload.themes?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {payload.themes.map((theme) => (
              <span
                key={theme}
                style={{
                  fontSize: 11,
                  color: 'var(--amber)',
                  background: 'var(--amber-soft)',
                  padding: '3px 9px',
                  borderRadius: 'var(--r-pill)',
                }}
              >
                #{theme}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
