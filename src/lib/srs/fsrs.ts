import { createEmptyCard, fsrs, generatorParameters, Rating, type Card, type Grade } from 'ts-fsrs'

const f = fsrs(generatorParameters({ enable_fuzz: true }))

export { Rating }

export interface SrsCardState {
  difficulty: number
  stability: number
  lastReview: Date
  nextDue: Date
  reviewCount: number
  lapses: number
}

export function createNewCard(): SrsCardState {
  const card = createEmptyCard()
  return {
    difficulty: card.difficulty,
    stability: card.stability,
    lastReview: card.last_review ?? new Date(),
    nextDue: card.due,
    reviewCount: card.reps,
    lapses: card.lapses,
  }
}

export function reviewCard(
  state: SrsCardState,
  rating: Grade
): SrsCardState {
  const card: Card = createEmptyCard()
  card.due = state.nextDue
  card.stability = state.stability
  card.difficulty = state.difficulty
  card.reps = state.reviewCount
  card.lapses = state.lapses
  card.last_review = state.lastReview

  const result = f.next(card, new Date(), rating)
  const next = result.card

  return {
    difficulty: next.difficulty,
    stability: next.stability,
    lastReview: new Date(),
    nextDue: next.due,
    reviewCount: next.reps,
    lapses: next.lapses,
  }
}

export function quizRatingToFsrs(correct: boolean): Grade {
  return correct ? Rating.Good : Rating.Again
}

// Returns 0..1 urgency for ranking
export function fsrsUrgency(nextDue: Date): number {
  const overdueDays = (Date.now() - nextDue.getTime()) / (1000 * 60 * 60 * 24)
  return Math.min(1, Math.max(0, overdueDays / 7))
}
