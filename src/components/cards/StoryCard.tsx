'use client'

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
    <div className="h-full flex flex-col justify-between p-6 bg-zinc-900 text-white overflow-y-auto">
      <div className="space-y-1">
        <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          {topicTitle} · Story
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center space-y-4 py-4">
        <h2 className="text-xl font-bold">{payload.title}</h2>
        <p className="text-base text-zinc-200 leading-relaxed whitespace-pre-wrap">
          {payload.story}
        </p>
      </div>

      <div className="space-y-2">
        {payload.historical_accuracy_notes && payload.historical_accuracy_notes.length > 0 && (
          <div className="text-xs text-zinc-500 space-y-1 border-t border-zinc-800 pt-2">
            {payload.historical_accuracy_notes.map((note, i) => (
              <p key={i}>※ {note}</p>
            ))}
          </div>
        )}
        {payload.themes && (
          <div className="flex flex-wrap gap-2">
            {payload.themes.map((theme) => (
              <span
                key={theme}
                className="text-xs bg-zinc-800 text-zinc-400 px-2 py-1 rounded-full"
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
