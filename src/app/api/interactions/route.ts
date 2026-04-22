import { NextRequest, NextResponse } from 'next/server'
import { INTERACTION_SIGNALS, updateUserVector } from '@/lib/algo/ranker'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { userId, itemId, kind, dwellMs, itemEmbedding, userVec } = body

    if (!userId || !itemId || !kind) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const validKinds = Object.keys(INTERACTION_SIGNALS)
    if (!validKinds.includes(kind)) {
      return NextResponse.json({ error: 'Invalid interaction kind' }, { status: 400 })
    }

    // Update user vector if embedding provided
    let updatedVec: number[] | null = null
    if (userVec && itemEmbedding && Array.isArray(userVec) && Array.isArray(itemEmbedding)) {
      const signal = INTERACTION_SIGNALS[kind] ?? 0
      updatedVec = updateUserVector(userVec, itemEmbedding, signal)
    }

    return NextResponse.json({
      ok: true,
      kind,
      updatedVec,
      dwellMs: dwellMs ?? null,
    })
  } catch (err) {
    console.error('[interactions/route] error:', err)
    return NextResponse.json({ error: 'Failed to log interaction' }, { status: 500 })
  }
}
