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
    <div className="h-full flex flex-col justify-between p-6 bg-zinc-900 text-white">
      <div className="space-y-1">
        <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          {topicTitle} · Quiz
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center space-y-6">
        <h2 className="text-xl font-bold leading-snug">{payload.question}</h2>

        <div className="space-y-3">
          {payload.options.map((option, idx) => {
            let className =
              'w-full text-left p-4 rounded-xl text-sm font-medium transition-colors '
            if (!answered) {
              className += 'bg-zinc-800 hover:bg-zinc-700 text-white cursor-pointer'
            } else if (idx === payload.correct_index) {
              className += 'bg-green-700 text-white'
            } else if (idx === selected) {
              className += 'bg-red-700 text-white'
            } else {
              className += 'bg-zinc-800 text-zinc-500'
            }

            return (
              <button key={idx} className={className} onClick={() => handleSelect(idx)}>
                <span className="font-bold mr-2">{['A', 'B', 'C', 'D'][idx]}.</span>
                {option}
              </button>
            )
          })}
        </div>

        {answered && (
          <div
            className={`rounded-xl p-4 text-sm space-y-1 ${
              correct ? 'bg-green-900/50 text-green-200' : 'bg-red-900/50 text-red-200'
            }`}
          >
            <p className="font-bold">{correct ? 'Correct!' : 'Not quite.'}</p>
            <p>{payload.explanation}</p>
            {payload.common_misconception && (
              <p className="text-xs opacity-70 mt-1">
                Common mix-up: {payload.common_misconception}
              </p>
            )}
          </div>
        )}
      </div>

      <div>
        <span className="text-xs text-zinc-600 capitalize">
          {payload.difficulty} · {payload.bloom_level}
        </span>
      </div>
    </div>
  )
}
