const WEIGHTS = {
  sim: 0.30,
  pop: 0.10,
  new: 0.15,
  srs: 0.20,
  fmt: 0.10,
  top: 0.10,
  dif: 0.05,
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (!a || !b || a.length !== b.length) return 0
  let dot = 0, normA = 0, normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB)
  return denom === 0 ? 0 : dot / denom
}

function logNormalize(value: number): number {
  return Math.log1p(value) / Math.log1p(1000)
}

interface RankableItem {
  id: string
  topicId: string
  format: string
  difficulty: string
  embedding: number[] | null
  globalImpressions: number
  globalSaves: number
  globalCompletes: number
}

interface SeenItem {
  itemId: string
  topicId: string
  format: string
  kind: string
}

interface SrsItem {
  itemId: string
  nextDue: Date
}

function noveltyBonus(item: RankableItem, lastSeen: SeenItem[]): number {
  const seenIds = new Set(lastSeen.map((s) => s.itemId))
  return seenIds.has(item.id) ? -1 : 0.5
}

function fsrsUrgency(item: RankableItem, dueItems: SrsItem[]): number {
  const due = dueItems.find((d) => d.itemId === item.id)
  if (!due) return 0
  const overdueDays = (Date.now() - due.nextDue.getTime()) / (1000 * 60 * 60 * 24)
  return Math.min(1, Math.max(0, overdueDays / 7))
}

function formatDiversity(format: string, lastSeen: SeenItem[]): number {
  const recent = lastSeen.slice(0, 5)
  const sameFormatCount = recent.filter((s) => s.format === format).length
  return sameFormatCount >= 2 ? -0.5 : 0.3
}

function topicDiversity(topicId: string, lastSeen: SeenItem[]): number {
  const recent = lastSeen.slice(0, 5)
  const lastItem = recent[0]
  if (lastItem?.topicId === topicId) return -0.3
  const sameTopicCount = recent.filter((s) => s.topicId === topicId).length
  return sameTopicCount >= 4 ? -0.5 : 0.2
}

function difficultyMatch(userLevel: number, itemDifficulty: string): number {
  const levelMap: Record<string, number> = { easy: 0.2, medium: 0.5, hard: 0.8 }
  const itemLevel = levelMap[itemDifficulty] ?? 0.5
  return 1 - Math.abs(userLevel - itemLevel)
}

function skipPenalty(item: RankableItem, lastSeen: SeenItem[]): number {
  const recent = lastSeen.filter(
    (s) => s.topicId === item.topicId && s.kind === 'skip_fast'
  )
  return recent.length * 0.2
}

function globalEngagement(item: RankableItem): number {
  return (item.globalSaves * 1.0 + item.globalCompletes * 0.6) /
    Math.max(1, item.globalImpressions)
}

export interface RankedItem extends RankableItem {
  score: number
}

export function rankItems(
  candidates: RankableItem[],
  userVec: number[] | null,
  lastSeen: SeenItem[],
  dueItems: SrsItem[],
  userLevel: number = 0.5,
  count: number = 20
): RankedItem[] {
  const scored: RankedItem[] = candidates.map((item) => {
    const sim = userVec && item.embedding
      ? cosineSimilarity(userVec, item.embedding)
      : 0

    const score =
      WEIGHTS.sim * sim +
      WEIGHTS.pop * logNormalize(globalEngagement(item)) +
      WEIGHTS.new * noveltyBonus(item, lastSeen) +
      WEIGHTS.srs * fsrsUrgency(item, dueItems) +
      WEIGHTS.fmt * formatDiversity(item.format, lastSeen) +
      WEIGHTS.top * topicDiversity(item.topicId, lastSeen) +
      WEIGHTS.dif * difficultyMatch(userLevel, item.difficulty) -
      skipPenalty(item, lastSeen)

    return { ...item, score }
  })

  const ranked = scored.sort((a, b) => b.score - a.score)
  const exploitCount = Math.floor(count * 0.9)
  const exploreCount = count - exploitCount

  const exploit = ranked.slice(0, exploitCount)
  const explorePool = ranked.slice(0, 50)
  const explore: RankedItem[] = []
  const usedIds = new Set(exploit.map((i) => i.id))
  for (let i = 0; i < explorePool.length && explore.length < exploreCount; i++) {
    const idx = Math.floor(Math.random() * explorePool.length)
    const candidate = explorePool[idx]
    if (!usedIds.has(candidate.id)) {
      explore.push(candidate)
      usedIds.add(candidate.id)
    }
  }

  return shuffle([...exploit, ...explore])
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function updateUserVector(
  userVec: number[],
  itemVec: number[],
  signal: number
): number[] {
  const alpha = 0.1
  const updated = userVec.map((v, i) => v + alpha * signal * (itemVec[i] ?? 0))
  const norm = Math.sqrt(updated.reduce((s, v) => s + v * v, 0))
  return norm === 0 ? updated : updated.map((v) => v / norm)
}

// Signal weights per interaction kind
export const INTERACTION_SIGNALS: Record<string, number> = {
  save: 1.0,
  share: 0.8,
  complete: 0.6,
  quiz_correct: 0.6,
  like: 0.2,
  view: 0.1,
  quiz_wrong: -0.1,
  skip_fast: -0.7,
  less: -0.9,
}
