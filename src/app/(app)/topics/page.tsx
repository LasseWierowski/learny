import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getUserTopics } from '@/lib/db/queries'
import { TopicsManager } from './TopicsManager'

export default async function TopicsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const topics = await getUserTopics(user.id).catch(() => [])

  return <TopicsManager initialTopics={topics} />
}
