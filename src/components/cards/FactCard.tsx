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
    <div className="h-full flex flex-col justify-between p-6 bg-zinc-900 text-white">
      <div className="space-y-1">
        <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          {topicTitle}
        </span>
      </div>

      <div className="space-y-4 flex-1 flex flex-col justify-center">
        <h2 className="text-2xl font-bold leading-snug">{payload.hook}</h2>
        <p className="text-lg text-zinc-200 leading-relaxed">{payload.fact}</p>
        <p className="text-sm text-zinc-400 leading-relaxed">{payload.context}</p>
      </div>

      <div className="space-y-2">
        {payload.tags && (
          <div className="flex flex-wrap gap-2">
            {payload.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs bg-zinc-800 text-zinc-400 px-2 py-1 rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
        {payload.source_hint && (
          <p className="text-xs text-zinc-600">Source: {payload.source_hint}</p>
        )}
      </div>
    </div>
  )
}
