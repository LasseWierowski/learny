'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertCircle } from 'lucide-react'
import { FactCard } from '@/components/cards/FactCard'
import { QuizCard } from '@/components/cards/QuizCard'
import { StoryCard } from '@/components/cards/StoryCard'
import { FeedActionBar } from './FeedActionBar'

interface FeedItem {
  id: string
  format: string
  payload: unknown
  topicTitle: string
  subAspect?: string
}

interface FeedContainerProps {
  items: FeedItem[]
  onInteraction?: (itemId: string, kind: string) => void
}

const cardVariants = {
  enter: (dir: number) => ({
    y: dir > 0 ? 80 : -80,
    opacity: 0,
    scale: 0.96,
  }),
  center: { y: 0, opacity: 1, scale: 1 },
  exit: (dir: number) => ({
    y: dir > 0 ? -80 : 80,
    opacity: 0,
    scale: 0.96,
  }),
}

function renderCard(item: FeedItem, onAnswer?: (correct: boolean) => void) {
  switch (item.format) {
    case 'fact_card':
      return (
        <FactCard
          payload={item.payload as Parameters<typeof FactCard>[0]['payload']}
          topicTitle={item.topicTitle}
        />
      )
    case 'quiz':
      return (
        <QuizCard
          payload={item.payload as Parameters<typeof QuizCard>[0]['payload']}
          topicTitle={item.topicTitle}
          onAnswer={onAnswer}
        />
      )
    case 'mini_story':
      return (
        <StoryCard
          payload={item.payload as Parameters<typeof StoryCard>[0]['payload']}
          topicTitle={item.topicTitle}
        />
      )
    default:
      return (
        <div
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--white)',
            borderRadius: 20,
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <AlertCircle size={28} color="var(--ink-3)" style={{ margin: '0 auto 8px' }} />
            <p style={{ fontSize: 13, color: 'var(--ink-3)' }}>{item.format} coming soon</p>
          </div>
        </div>
      )
  }
}

export function FeedContainer({ items, onInteraction }: FeedContainerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0)
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
  const startY = useRef<number | null>(null)
  const enteredAt = useRef<number>(Date.now())
  const currentIndexRef = useRef(currentIndex)
  currentIndexRef.current = currentIndex

  const goNext = useCallback(() => {
    if (currentIndexRef.current >= items.length - 1) return
    const dwellMs = Date.now() - enteredAt.current
    const item = items[currentIndexRef.current]
    if (item) onInteraction?.(item.id, dwellMs < 2000 ? 'skip_fast' : 'complete')
    setDirection(1)
    setCurrentIndex((i) => i + 1)
    enteredAt.current = Date.now()
  }, [items, onInteraction])

  const goPrev = useCallback(() => {
    if (currentIndexRef.current <= 0) return
    setDirection(-1)
    setCurrentIndex((i) => i - 1)
    enteredAt.current = Date.now()
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowDown') goNext()
      if (e.key === 'ArrowUp') goPrev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goNext, goPrev])

  function handleTouchStart(e: React.TouchEvent) {
    startY.current = e.touches[0].clientY
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (startY.current === null) return
    const delta = startY.current - e.changedTouches[0].clientY
    if (delta > 50) goNext()
    else if (delta < -50) goPrev()
    startY.current = null
  }

  const item = items[currentIndex]

  if (!item) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
        <p style={{ fontSize: 14, color: 'var(--ink-3)' }}>Kein Inhalt. Füge ein Thema hinzu.</p>
      </div>
    )
  }

  const isSaved = savedIds.has(item.id)

  function handleAction(kind: string) {
    if (kind === 'save') {
      setSavedIds((prev) => {
        const next = new Set(prev)
        if (next.has(item.id)) next.delete(item.id)
        else next.add(item.id)
        return next
      })
    }
    onInteraction?.(item.id, kind)
  }

  return (
    <div
      style={{
        width: '100%',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        minHeight: 0,
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Card stack */}
      <div
        style={{
          flex: 1,
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 20,
          boxShadow: 'var(--shadow-card)',
          minHeight: 0,
        }}
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={item.id}
            custom={direction}
            variants={cardVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 340, damping: 32, mass: 0.8 }}
            style={{ position: 'absolute', inset: 0 }}
          >
            {renderCard(item, (correct) => {
              onInteraction?.(item.id, correct ? 'quiz_correct' : 'quiz_wrong')
            })}
          </motion.div>
        </AnimatePresence>

        <FeedActionBar
          isSaved={isSaved}
          onSave={() => handleAction('save')}
          onLike={() => handleAction('like')}
          onLess={() => handleAction('less')}
        />
      </div>

      {/* Dot indicators */}
      <div
        style={{
          display: 'flex',
          gap: 5,
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 10,
          flexShrink: 0,
        }}
      >
        {items.slice(0, 10).map((_, i) => (
          <button
            key={i}
            onClick={() => {
              setDirection(i > currentIndex ? 1 : -1)
              setCurrentIndex(i)
            }}
            style={{
              width: i === currentIndex ? 18 : 5,
              height: 5,
              borderRadius: 'var(--r-pill)',
              background: i === currentIndex ? 'var(--brand)' : 'var(--divider)',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
              transition: 'all 0.25s',
            }}
          />
        ))}
        {items.length > 10 && (
          <span style={{ fontSize: 10, color: 'var(--ink-3)', marginLeft: 2 }}>
            +{items.length - 10}
          </span>
        )}
      </div>
    </div>
  )
}
