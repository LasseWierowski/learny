import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { INTERACTION_SIGNALS, updateUserVector } from '@/lib/algo/ranker'
import {
  logInteraction,
  incrementContentItemStats,
  getContentItemWithEmbedding,
  getUser,
  updateUserVec,
  getSrsState,
  upsertSrsState,
} from '@/lib/db/queries'
import { reviewCard, createNewCard, quizRatingToFsrs } from '@/lib/srs/fsrs'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { itemId, kind, dwellMs } = body

    if (!itemId || !kind) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const validKinds = Object.keys(INTERACTION_SIGNALS)
    if (!validKinds.includes(kind)) {
      return NextResponse.json({ error: 'Invalid interaction kind' }, { status: 400 })
    }

    // Log interaction + update aggregate counts in parallel
    await Promise.all([
      logInteraction({ userId: user.id, itemId, kind, dwellMs }),
      incrementContentItemStats(itemId, kind),
    ])

    // SRS update for quiz results (non-blocking)
    if (kind === 'quiz_correct' || kind === 'quiz_wrong') {
      const rating = quizRatingToFsrs(kind === 'quiz_correct')
      const existingState = await getSrsState(user.id, itemId)
      const newState = existingState
        ? reviewCard(existingState as Parameters<typeof reviewCard>[0], rating)
        : reviewCard(createNewCard(), rating)
      await upsertSrsState(user.id, itemId, newState)
    }

    // Vector update for strong signals (non-blocking)
    const signal = INTERACTION_SIGNALS[kind] ?? 0
    if (Math.abs(signal) >= 0.2) {
      const [itemData, userData] = await Promise.all([
        getContentItemWithEmbedding(itemId),
        getUser(user.id),
      ])

      if (itemData?.embedding && userData?.profileVec) {
        const updatedVec = updateUserVector(
          userData.profileVec as number[],
          itemData.embedding as number[],
          signal
        )
        await updateUserVec(user.id, updatedVec)
      }
    }

    return NextResponse.json({ ok: true, kind })
  } catch (err) {
    console.error('[interactions/route] error:', err)
    return NextResponse.json({ error: 'Failed to log interaction' }, { status: 500 })
  }
}
