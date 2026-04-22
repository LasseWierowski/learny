'use client'

import { useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FactCard } from '@/components/cards/FactCard'
import { QuizCard } from '@/components/cards/QuizCard'
import { StoryCard } from '@/components/cards/StoryCard'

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

function renderCard(item: FeedItem, onAnswer?: (correct: boolean) => void) {
  const props = { topicTitle: item.topicTitle }

  switch (item.format) {
    case 'fact_card':
      return <FactCard payload={item.payload as Parameters<typeof FactCard>[0]['payload']} {...props} />
    case 'quiz':
      return <QuizCard payload={item.payload as Parameters<typeof QuizCard>[0]['payload']} {...props} onAnswer={onAnswer} />
    case 'mini_story':
      return <StoryCard payload={item.payload as Parameters<typeof StoryCard>[0]['payload']} {...props} />
    default:
      return (
        <div className="h-full flex items-center justify-center bg-zinc-900 text-zinc-400 p-6">
          <p className="text-center">
            <span className="block text-2xl mb-2">🚧</span>
            {item.format} format coming soon
          </p>
        </div>
      )
  }
}

export function FeedContainer({ items, onInteraction }: FeedContainerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const startY = useRef<number | null>(null)
  const enteredAt = useRef<number>(Date.now())

  const goNext = useCallback(() => {
    const dwellMs = Date.now() - enteredAt.current
    const item = items[currentIndex]
    if (item) onInteraction?.(item.id, dwellMs < 2000 ? 'skip_fast' : 'complete')
    setCurrentIndex((i) => Math.min(i + 1, items.length - 1))
    enteredAt.current = Date.now()
  }, [currentIndex, items, onInteraction])

  const goPrev = useCallback(() => {
    setCurrentIndex((i) => Math.max(i - 1, 0))
    enteredAt.current = Date.now()
  }, [])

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
      <div className="h-screen flex items-center justify-center bg-black text-white">
        <p className="text-zinc-400">No more items. Add a topic to continue learning.</p>
      </div>
    )
  }

  return (
    <div
      className="h-screen overflow-hidden bg-black relative"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Progress indicator */}
      <div className="absolute top-0 left-0 right-0 z-10 h-1 bg-zinc-800">
        <div
          className="h-full bg-white transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / items.length) * 100}%` }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -30 }}
          transition={{ duration: 0.2 }}
          className="h-full"
        >
          {renderCard(item, (correct) => {
            onInteraction?.(item.id, correct ? 'quiz_correct' : 'quiz_wrong')
          })}
        </motion.div>
      </AnimatePresence>

      {/* Action buttons */}
      <div className="absolute bottom-8 right-4 flex flex-col gap-4 z-10">
        <button
          onClick={() => onInteraction?.(item.id, 'save')}
          className="w-12 h-12 rounded-full bg-zinc-800/80 backdrop-blur flex items-center justify-center text-xl hover:bg-zinc-700 transition-colors"
          title="Save"
        >
          🔖
        </button>
        <button
          onClick={() => onInteraction?.(item.id, 'like')}
          className="w-12 h-12 rounded-full bg-zinc-800/80 backdrop-blur flex items-center justify-center text-xl hover:bg-zinc-700 transition-colors"
          title="Like"
        >
          ❤️
        </button>
        <button
          onClick={() => onInteraction?.(item.id, 'less')}
          className="w-12 h-12 rounded-full bg-zinc-800/80 backdrop-blur flex items-center justify-center text-xl hover:bg-zinc-700 transition-colors"
          title="Show less"
        >
          👎
        </button>
      </div>

      {/* Swipe hint */}
      {currentIndex < items.length - 1 && (
        <button
          onClick={goNext}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-zinc-600 text-xs flex flex-col items-center gap-1 z-10"
        >
          <span>swipe up</span>
          <span>↑</span>
        </button>
      )}
    </div>
  )
}
