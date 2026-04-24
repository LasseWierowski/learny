'use client'

interface FactCardPayload {
  hook: string
  fact: string
  context: string
  source_hint: string
  confidence: string
  tags: string[]
}

interface FactCardProps {
  payload: FactCardPayload
  topicTitle: string
}

export function FactCard({ payload, topicTitle }: FactCardProps) {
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
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'auto' }}>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '0.10em',
            textTransform: 'uppercase',
            color: 'var(--brand)',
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
            color: 'var(--brand)',
            background: 'var(--brand-soft)',
            padding: '3px 9px',
            borderRadius: 'var(--r-pill)',
          }}
        >
          Fact
        </span>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1rem', padding: '1.5rem 0' }}>
        <h2
          className="font-display"
          style={{
            fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)',
            fontWeight: 700,
            lineHeight: 1.3,
            color: 'var(--ink)',
          }}
        >
          {payload.hook}
        </h2>
        <p style={{ fontSize: '0.95rem', lineHeight: 1.7, color: 'var(--ink-2)' }}>
          {payload.fact}
        </p>
        <p style={{ fontSize: '0.85rem', lineHeight: 1.65, color: 'var(--ink-3)' }}>
          {payload.context}
        </p>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {payload.tags?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {payload.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: 11,
                  color: 'var(--brand)',
                  background: 'var(--brand-soft)',
                  padding: '3px 9px',
                  borderRadius: 'var(--r-pill)',
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
        {payload.source_hint && (
          <p style={{ fontSize: 11, color: 'var(--ink-3)' }}>{payload.source_hint}</p>
        )}
      </div>
    </div>
  )
}
