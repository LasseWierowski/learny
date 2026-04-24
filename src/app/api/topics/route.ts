import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateTopicContent } from '@/lib/ai/generateTopic'
import { detectParentCategory } from '@/lib/ai/categorize'
import { createTopicWithItems, upsertUser } from '@/lib/db/queries'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await upsertUser(user.id, user.email!)

    const body = await req.json()
    const { title, contentTypes, specializations, priority } = body

    if (!title || typeof title !== 'string' || title.trim().length < 2) {
      return NextResponse.json({ error: 'Invalid topic title' }, { status: 400 })
    }

    const topicTitle = title.trim()

    // Run categorization and content generation in parallel
    const [parentCategory, generated] = await Promise.all([
      detectParentCategory(topicTitle),
      generateTopicContent(topicTitle),
    ])

    // Write everything to DB in a single transaction
    const { topic, items: insertedItems } = await createTopicWithItems(
      {
        slug: generated.topicSlug,
        title: topicTitle,
        parentCategory,
        userId: user.id,
        contentTypes: Array.isArray(contentTypes) ? contentTypes : ['fact_card', 'quiz', 'mini_story'],
        specializations: typeof specializations === 'string' ? specializations : undefined,
        priority: typeof priority === 'number' ? priority : 1.0,
      },
      generated.firstItems
    )

    return NextResponse.json({
      topicId: topic.id,
      items: insertedItems.map((item) => ({
        id: item.id,
        format: item.format,
        topicTitle,
        payload: item.payload,
      })),
      planLength: generated.plan.length,
    })
  } catch (err) {
    console.error('[topics/route] error:', err)
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 })
  }
}
