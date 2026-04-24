'use client'

import { useState } from 'react'
import { Drawer } from 'vaul'
import { BookOpen, Brain, BookMarked, Image, X } from 'lucide-react'
import { useCreationQueue } from '@/lib/context/CreationQueueContext'

const CONTENT_TYPES = [
  { value: 'fact_card', label: 'Fakten', icon: BookOpen, color: 'var(--brand)' },
  { value: 'quiz', label: 'Quiz', icon: Brain, color: 'var(--mint)' },
  { value: 'mini_story', label: 'Geschichten', icon: BookMarked, color: 'var(--amber)' },
  { value: 'photo', label: 'Fotos', icon: Image, color: 'var(--ink-3)' },
]

const PRIORITY_OPTIONS = [
  { value: 0.5, label: 'Niedrig' },
  { value: 1.0, label: 'Normal' },
  { value: 2.0, label: 'Hoch' },
]

interface FeedItem {
  id: string
  format: string
  topicTitle: string
  payload: unknown
}

interface AddTopicDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onTopicAdded: (items: FeedItem[]) => void
}

export function AddTopicDrawer({ open, onOpenChange, onTopicAdded }: AddTopicDrawerProps) {
  const [title, setTitle] = useState('')
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['fact_card', 'quiz', 'mini_story'])
  const [specializations, setSpecializations] = useState('')
  const [priority, setPriority] = useState(1.0)
  const { enqueue } = useCreationQueue()

  function toggleType(value: string) {
    setSelectedTypes((prev) =>
      prev.includes(value)
        ? prev.length > 1
          ? prev.filter((t) => t !== value)
          : prev
        : [...prev, value]
    )
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || title.trim().length < 2) return

    const params = {
      title: title.trim(),
      contentTypes: selectedTypes,
      specializations: specializations.trim() || undefined,
      priority,
    }

    onOpenChange(false)
    setTitle('')
    setSpecializations('')
    setSelectedTypes(['fact_card', 'quiz', 'mini_story'])
    setPriority(1.0)

    enqueue(params, onTopicAdded)
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    fontSize: 15,
    padding: '12px 14px',
    borderRadius: 12,
    border: '1.5px solid var(--divider)',
    background: 'var(--cream)',
    color: 'var(--ink)',
    outline: 'none',
    fontFamily: 'var(--font-outfit), sans-serif',
    boxSizing: 'border-box',
  }

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(26,22,40,0.45)',
            zIndex: 100,
          }}
        />
        <Drawer.Content
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'var(--white)',
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            padding: '0 1.5rem 2rem',
            zIndex: 101,
            maxHeight: '92dvh',
            overflowY: 'auto',
            fontFamily: 'var(--font-outfit), sans-serif',
          }}
        >
          {/* Handle */}
          <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 4px' }}>
            <div
              style={{
                width: 40,
                height: 4,
                background: 'var(--divider)',
                borderRadius: 2,
              }}
            />
          </div>

          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 0 20px',
            }}
          >
            <Drawer.Title
              style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)', margin: 0 }}
            >
              Thema hinzufügen
            </Drawer.Title>
            <button
              onClick={() => onOpenChange(false)}
              style={{
                background: 'var(--cream)',
                border: '1px solid var(--divider)',
                borderRadius: '50%',
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={15} color="var(--ink-3)" />
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Title */}
            <div>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 6, letterSpacing: '0.04em', textTransform: 'uppercase' }}
              >
                Thema *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="z.B. Russland im Zweiten Weltkrieg"
                required
                minLength={2}
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = 'var(--brand)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--divider)')}
              />
            </div>

            {/* Content types */}
            <div>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 10, letterSpacing: '0.04em', textTransform: 'uppercase' }}
              >
                Inhaltstypen
              </label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {CONTENT_TYPES.map(({ value, label, icon: Icon, color }) => {
                  const active = selectedTypes.includes(value)
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => toggleType(value)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '7px 13px',
                        borderRadius: 'var(--r-pill)',
                        border: `1.5px solid ${active ? color : 'var(--divider)'}`,
                        background: active ? `${color}14` : 'var(--cream)',
                        color: active ? color : 'var(--ink-3)',
                        fontSize: 13,
                        fontWeight: 500,
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                        fontFamily: 'var(--font-outfit), sans-serif',
                      }}
                    >
                      <Icon size={13} />
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Priority */}
            <div>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 10, letterSpacing: '0.04em', textTransform: 'uppercase' }}
              >
                Priorität
              </label>
              <div
                style={{
                  display: 'flex',
                  gap: 6,
                  background: 'var(--cream)',
                  padding: 4,
                  borderRadius: 12,
                  border: '1px solid var(--divider)',
                }}
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPriority(opt.value)}
                    style={{
                      flex: 1,
                      padding: '8px 0',
                      borderRadius: 9,
                      border: 'none',
                      background: priority === opt.value ? 'var(--white)' : 'transparent',
                      color: priority === opt.value ? 'var(--ink)' : 'var(--ink-3)',
                      fontSize: 13,
                      fontWeight: priority === opt.value ? 600 : 400,
                      cursor: 'pointer',
                      boxShadow: priority === opt.value ? 'var(--shadow-sm)' : 'none',
                      transition: 'all 0.15s',
                      fontFamily: 'var(--font-outfit), sans-serif',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Specializations */}
            <div>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 6, letterSpacing: '0.04em', textTransform: 'uppercase' }}
              >
                Spezialisierung (optional)
              </label>
              <textarea
                value={specializations}
                onChange={(e) => setSpecializations(e.target.value)}
                placeholder="z.B. Ostfront, Stalingrad, Luftwaffe…"
                rows={2}
                style={{ ...inputStyle, resize: 'none', lineHeight: 1.6 }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--brand)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--divider)')}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={title.trim().length < 2}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: 14,
                border: 'none',
                background: title.trim().length < 2 ? 'var(--cream-2)' : 'var(--brand)',
                color: title.trim().length < 2 ? 'var(--ink-3)' : '#fff',
                fontSize: 15,
                fontWeight: 600,
                cursor: title.trim().length < 2 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: title.trim().length < 2 ? 'none' : '0 4px 14px rgba(79,70,229,0.3)',
                transition: 'all 0.15s',
                fontFamily: 'var(--font-outfit), sans-serif',
              }}
            >
              Hinzufügen
            </button>
          </form>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
