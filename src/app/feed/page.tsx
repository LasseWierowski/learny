import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getUserTopics, getContentItems, getRecentInteractions, getUserSrsItems, getUser } from '@/lib/db/queries'
import { rankItems } from '@/lib/algo/ranker'
import { FeedClient } from './FeedClient'

export default async function FeedPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Fetch all data in parallel
  const [userTopicsData, recentInteractions, srsItems, userData] = await Promise.all([
    getUserTopics(user.id),
    getRecentInteractions(user.id, 20),
    getUserSrsItems(user.id),
    getUser(user.id),
  ]).catch(() => [[], [], [], null] as const)

  const activeTopics = userTopicsData.filter((t) => !t.paused)
  const topicIds = activeTopics.map((t) => t.topicId!).filter(Boolean)
  const rawItems = topicIds.length > 0 ? await getContentItems(topicIds, 100).catch(() => []) : []

  const topicTitleMap = Object.fromEntries(userTopicsData.map((t) => [t.topicId, t.title]))

  const rankableItems = rawItems.map((item) => ({
    id: item.id,
    topicId: item.topicId ?? '',
    format: item.format,
    difficulty: item.difficulty ?? 'medium',
    embedding: item.embedding as number[] | null,
    globalImpressions: item.globalImpressions ?? 0,
    globalSaves: item.globalSaves ?? 0,
    globalCompletes: item.globalCompletes ?? 0,
  }))

  const seenItems = recentInteractions.map((i) => ({
    itemId: i.itemId ?? '',
    topicId: i.topicId ?? '',
    format: i.format ?? '',
    kind: i.kind,
  }))

  const dueItems = srsItems.map((s) => ({
    itemId: s.itemId ?? '',
    nextDue: s.nextDue ?? new Date(),
  }))

  const ranked = rankItems(
    rankableItems,
    (userData?.profileVec ?? null) as number[] | null,
    seenItems,
    dueItems
  )

  const feedItems = ranked
    .map((item) => {
      const raw = rawItems.find((r) => r.id === item.id)
      return {
        id: item.id,
        format: item.format,
        topicTitle: topicTitleMap[item.topicId] ?? 'Unbekannt',
        payload: raw?.payload ?? null,
      }
    })
    .filter((item) => item.payload != null) as Array<{
    id: string
    format: string
    topicTitle: string
    payload: unknown
  }>

  return <FeedClient initialItems={feedItems} hasTopics={topicIds.length > 0} />
}
