'use client'

import { useState } from 'react'
import { FeedContainer } from '@/components/feed/FeedContainer'

const DEMO_ITEMS = [
  {
    id: 'demo-1',
    format: 'fact_card',
    topicTitle: 'Zweiter Weltkrieg',
    payload: {
      hook: 'Die Sowjetunion verlor mehr Menschen als alle anderen Alliierten zusammen.',
      fact: 'Ca. 27 Mio. sowjetische Tote vs. ~870k bei USA, UK und Frankreich zusammen.',
      context: 'Das entspricht 14% der Vorkriegsbevölkerung der UdSSR – ein beispielloser Verlust in der modernen Geschichte.',
      source_hint: 'Wikipedia: World War II casualties',
      confidence: 'high',
      tags: ['ww2', 'casualties', 'eastern-front'],
    },
  },
  {
    id: 'demo-2',
    format: 'quiz',
    topicTitle: 'Zweiter Weltkrieg',
    payload: {
      question: 'Warum eröffnete Hitler 1941 trotz laufendem Westfront-Krieg die Ostfront?',
      options: [
        'Rohstoffe und "Lebensraum" im Osten',
        'Stalin drohte mit einem Angriff',
        'Japan drängte darauf',
        'Italien forderte es',
      ],
      correct_index: 0,
      explanation: 'Hitlers "Generalplan Ost" zielte auf Getreide, Öl und Siedlungsraum – ideologisch verwurzelt in der Lebensraum-Doktrin.',
      common_misconception: 'Die Präventivkrieg-These (Suworow) ist in der Forschung weitgehend widerlegt.',
      difficulty: 'medium',
      bloom_level: 'understand',
    },
  },
  {
    id: 'demo-3',
    format: 'mini_story',
    topicTitle: 'Zweiter Weltkrieg',
    payload: {
      title: 'Stalingrad, November 1942',
      story: 'Der Schnee knirscht unter Pavels Stiefeln. Er ist 22, Schlosser aus Tula, und hat noch nie einen Winter wie diesen erlebt. Drei Meter entfernt liegt ein zerstörtes Gebäude – gestern war es noch deutsch, heute ist es wieder sowjetisch. Vielleicht. Die Linie verläuft durch jeden Stock, jedes Zimmer, manchmal durch jede Wand. Pavel drückt sich gegen den Beton. Irgendwo klappert Metall. Dann Stille. Er atmet durch den Mund, damit der Dampf nicht sichtbar ist. In seiner Tasche: ein Foto seiner Mutter, ein Brief den er noch nicht abgeschickt hat, und drei Patronen. Er wartet. Draußen bricht die Operation Uranus an – hunderttausende sowjetische Soldaten schließen Paulus ein. Pavel weiß davon nichts. Er weiß nur, dass er bis morgen früh durchhalten muss.',
      historical_accuracy_notes: [
        'Dialoge und Details sind plausibel rekonstruiert, nicht dokumentiert.',
        'Operation Uranus startete am 19.11.1942.',
      ],
      themes: ['eastern-front', 'urban-warfare', 'stalingrad'],
    },
  },
]

export default function FeedPage() {
  const [topicInput, setTopicInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState(DEMO_ITEMS)
  const [interactions, setInteractions] = useState<string[]>([])

  async function handleAddTopic(e: React.FormEvent) {
    e.preventDefault()
    if (!topicInput.trim()) return
    setLoading(true)
    try {
      const res = await fetch('/api/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: topicInput.trim() }),
      })
      if (res.ok) {
        const data = await res.json()
        const newItems = data.items.map((item: Record<string, unknown>, i: number) => ({
          id: `${data.topicSlug}-${i}`,
          format: item.format as string,
          topicTitle: topicInput.trim(),
          payload: item.payload,
        }))
        setItems((prev) => [...newItems, ...prev])
        setTopicInput('')
      }
    } finally {
      setLoading(false)
    }
  }

  function handleInteraction(itemId: string, kind: string) {
    setInteractions((prev) => [`${kind}: ${itemId.slice(0, 8)}`, ...prev.slice(0, 4)])
    fetch('/api/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'demo-user', itemId, kind }),
    }).catch(console.error)
  }

  return (
    <div className="relative">
      {/* Topic input overlay */}
      <div className="fixed top-4 left-4 right-20 z-20">
        <form onSubmit={handleAddTopic} className="flex gap-2">
          <input
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="Add a topic (e.g. Quantum Physics)"
            className="flex-1 bg-zinc-900/90 backdrop-blur text-white placeholder:text-zinc-500 text-sm px-3 py-2 rounded-lg border border-zinc-700 focus:outline-none focus:border-zinc-400"
          />
          <button
            type="submit"
            disabled={loading || !topicInput.trim()}
            className="bg-white text-black text-sm font-semibold px-3 py-2 rounded-lg disabled:opacity-50"
          >
            {loading ? '...' : '+'}
          </button>
        </form>
      </div>

      <FeedContainer items={items} onInteraction={handleInteraction} />

      {/* Debug: interaction log */}
      {interactions.length > 0 && (
        <div className="fixed bottom-4 left-4 z-20 text-xs text-zinc-600 space-y-1">
          {interactions.map((i, idx) => (
            <div key={idx}>{i}</div>
          ))}
        </div>
      )}
    </div>
  )
}
