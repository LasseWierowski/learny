import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getLatestJobForTopic } from '@/lib/db/queries'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: topicId } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const job = await getLatestJobForTopic(topicId)

  return NextResponse.json({
    status: job?.status ?? 'pending',
    itemsGenerated: job?.itemsGenerated ?? 0,
  })
}
