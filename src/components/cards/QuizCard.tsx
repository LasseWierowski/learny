'use client'

import { useState } from 'react'

interface QuizCardPayload {
  question: string
  options: string[]
  correct_index: number
  explanation: string
  common_misconception?: string
  difficulty: string
  bloom_level: string
}

interface QuizCardProps {
  payload: QuizCardPayload
  topicTitle: string
  onAnswer?: (correct: boolean) => void
}

export function QuizCard({ payload, topicTitle, onAnswer }: QuizCardProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const answered = selected !== null
  const correct = selected === payload.correct_index

  function handleSelect(idx: number) {
    if (answered) return
    setSelected(idx)
    onAnswer?.(idx === payload.correct_index)
  }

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
            color: 'var(--mint)',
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
            color: 'var(--mint)',
            background: 'var(--mint-soft)',
            padding: '3px 9px',
            borderRadius: 'var(--r-pill)',
          }}
        >
          Quiz
        </span>
      </div>

      {/* Question + options */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1.25rem', padding: '1rem 0' }}>
        <h2
          className="font-display"
          style={{ fontSize: 'clamp(1.05rem, 2vw, 1.3rem)', fontWeight: 700, lineHeight: 1.35, color: 'var(--ink)' }}
        >
          {payload.question}
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {payload.options.map((option, idx) => {
            let bg = 'var(--cream)'
            let border = '1.5px solid var(--divider)'
            let color = 'var(--ink)'
            let opacity = 1

            if (answered) {
              if (idx === payload.correct_index) {
                bg = 'var(--mint-soft)'
                border = '1.5px solid var(--mint)'
                color = 'var(--mint)'
              } else if (idx === selected) {
                bg = 'var(--coral-soft)'
                border = '1.5px solid var(--coral)'
                color = 'var(--coral)'
              } else {
                opacity = 0.45
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '11px 14px',
                  borderRadius: 10,
                  border,
                  background: bg,
                  color,
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  cursor: answered ? 'default' : 'pointer',
                  opacity,
                  transition: 'all 0.15s',
                  fontFamily: 'var(--font-outfit), sans-serif',
                }}
              >
                <span style={{ fontWeight: 700, marginRight: 8, opacity: 0.7 }}>
                  {['A', 'B', 'C', 'D'][idx]}.
                </span>
                {option}
              </button>
            )
          })}
        </div>

        {answered && (
          <div
            style={{
              borderRadius: 12,
              padding: '14px 16px',
              background: correct ? 'var(--mint-soft)' : 'var(--coral-soft)',
              border: correct ? '1px solid rgba(16,185,129,0.2)' : '1px solid rgba(244,63,94,0.2)',
            }}
          >
            <p
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                color: correct ? 'var(--mint)' : 'var(--coral)',
                marginBottom: 6,
              }}
            >
              {correct ? 'Correct' : 'Not quite'}
            </p>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--ink-2)' }}>
              {payload.explanation}
            </p>
            {payload.common_misconception && (
              <p style={{ marginTop: 6, fontSize: '0.8rem', color: 'var(--ink-3)' }}>
                Common mix-up: {payload.common_misconception}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div>
        <span style={{ fontSize: 11, color: 'var(--ink-3)', textTransform: 'capitalize' }}>
          {payload.difficulty} · {payload.bloom_level}
        </span>
      </div>
    </div>
  )
}
