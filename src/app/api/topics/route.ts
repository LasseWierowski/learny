import { NextRequest, NextResponse } from 'next/server'
import { generateTopicContent } from '@/lib/ai/generateTopic'

export async function POST(req: NextRequest) {
  try {
    const { title } = await req.json()

    if (!title || typeof title !== 'string' || title.trim().length < 2) {
      return NextResponse.json({ error: 'Invalid topic title' }, { status: 400 })
    }

    const result = await generateTopicContent(title.trim())

    return NextResponse.json({
      topicSlug: result.topicSlug,
      items: result.firstItems,
      planLength: result.plan.length,
    })
  } catch (err) {
    console.error('[topics/route] error:', err)
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 })
  }
}
