import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updateUserTopic, deleteUserTopic } from '@/lib/db/queries'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: topicId } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { priority, paused, contentTypes } = body

  const data: { priority?: number; paused?: boolean; contentTypes?: string[] } = {}
  if (typeof priority === 'number') data.priority = priority
  if (typeof paused === 'boolean') data.paused = paused
  if (Array.isArray(contentTypes)) data.contentTypes = contentTypes

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
  }

  await updateUserTopic(user.id, topicId, data)
  return NextResponse.json({ ok: true })
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: topicId } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await deleteUserTopic(user.id, topicId)
  return NextResponse.json({ ok: true })
}
