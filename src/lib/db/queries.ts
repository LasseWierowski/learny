import { db } from './index'
import {
  users,
  topics,
  userTopics,
  contentItems,
  userInteractions,
  srsState,
  generationJobs,
} from './schema'
import { eq, inArray, desc, and, sql } from 'drizzle-orm'
import type { SrsCardState } from '@/lib/srs/fsrs'

// ── Users ──────────────────────────────────────────────────────────────────

export async function upsertUser(id: string, email: string) {
  await db.insert(users).values({ id, email }).onConflictDoNothing()
}

export async function getUser(userId: string) {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1)
  return user ?? null
}

export async function updateUserVec(userId: string, vec: number[]) {
  await db.update(users).set({ profileVec: vec }).where(eq(users.id, userId))
}

// ── Topics ─────────────────────────────────────────────────────────────────

export async function getUserTopics(userId: string) {
  return db
    .select({
      topicId: userTopics.topicId,
      title: topics.title,
      slug: topics.slug,
      parentCategory: topics.parentCategory,
      priority: userTopics.priority,
      paused: userTopics.paused,
      masteryLevel: userTopics.masteryLevel,
      contentTypes: userTopics.contentTypes,
      specializations: userTopics.specializations,
      addedAt: userTopics.addedAt,
      itemCount: topics.itemCount,
    })
    .from(userTopics)
    .innerJoin(topics, eq(userTopics.topicId, topics.id))
    .where(eq(userTopics.userId, userId))
    .orderBy(desc(userTopics.priority))
}

export type UserTopicRow = Awaited<ReturnType<typeof getUserTopics>>[number]

export async function updateUserTopic(
  userId: string,
  topicId: string,
  data: { priority?: number; paused?: boolean; contentTypes?: string[] }
) {
  await db
    .update(userTopics)
    .set(data)
    .where(and(eq(userTopics.userId, userId), eq(userTopics.topicId, topicId)))
}

export async function deleteUserTopic(userId: string, topicId: string) {
  await db
    .delete(userTopics)
    .where(and(eq(userTopics.userId, userId), eq(userTopics.topicId, topicId)))
}

// ── Content items ──────────────────────────────────────────────────────────

export async function getContentItems(topicIds: string[], limit = 100) {
  if (topicIds.length === 0) return []
  return db
    .select()
    .from(contentItems)
    .where(inArray(contentItems.topicId, topicIds))
    .limit(limit)
}

export async function getContentItemWithEmbedding(itemId: string) {
  const [item] = await db
    .select({ id: contentItems.id, embedding: contentItems.embedding, topicId: contentItems.topicId })
    .from(contentItems)
    .where(eq(contentItems.id, itemId))
    .limit(1)
  return item ?? null
}

export async function incrementContentItemStats(itemId: string, kind: string) {
  if (kind === 'save') {
    await db
      .update(contentItems)
      .set({
        globalSaves: sql`${contentItems.globalSaves} + 1`,
        globalImpressions: sql`${contentItems.globalImpressions} + 1`,
      })
      .where(eq(contentItems.id, itemId))
  } else if (kind === 'complete' || kind === 'quiz_correct') {
    await db
      .update(contentItems)
      .set({
        globalCompletes: sql`${contentItems.globalCompletes} + 1`,
        globalImpressions: sql`${contentItems.globalImpressions} + 1`,
      })
      .where(eq(contentItems.id, itemId))
  } else if (kind !== 'skip_fast') {
    await db
      .update(contentItems)
      .set({ globalImpressions: sql`${contentItems.globalImpressions} + 1` })
      .where(eq(contentItems.id, itemId))
  }
}

// ── Interactions ───────────────────────────────────────────────────────────

export async function logInteraction(data: {
  userId: string
  itemId: string
  kind: string
  dwellMs?: number
}) {
  await db.insert(userInteractions).values({
    userId: data.userId,
    itemId: data.itemId,
    kind: data.kind,
    dwellMs: data.dwellMs,
  })
}

export async function getRecentInteractions(userId: string, limit = 20) {
  return db
    .select({
      itemId: userInteractions.itemId,
      kind: userInteractions.kind,
      topicId: contentItems.topicId,
      format: contentItems.format,
      dwellMs: userInteractions.dwellMs,
      createdAt: userInteractions.createdAt,
    })
    .from(userInteractions)
    .leftJoin(contentItems, eq(userInteractions.itemId, contentItems.id))
    .where(eq(userInteractions.userId, userId))
    .orderBy(desc(userInteractions.createdAt))
    .limit(limit)
}

export async function getUserSavedItems(userId: string) {
  const saves = await db
    .select({ itemId: userInteractions.itemId })
    .from(userInteractions)
    .where(and(eq(userInteractions.userId, userId), eq(userInteractions.kind, 'save')))
    .orderBy(desc(userInteractions.createdAt))
    .limit(100)

  if (saves.length === 0) return []

  const itemIds = [
    ...new Set(saves.map((s) => s.itemId).filter((id): id is string => id !== null)),
  ]

  return db
    .select({
      id: contentItems.id,
      format: contentItems.format,
      payload: contentItems.payload,
      topicId: contentItems.topicId,
      topicTitle: topics.title,
    })
    .from(contentItems)
    .innerJoin(topics, eq(contentItems.topicId, topics.id))
    .where(inArray(contentItems.id, itemIds))
}

// ── SRS ────────────────────────────────────────────────────────────────────

export async function getUserSrsItems(userId: string) {
  return db
    .select()
    .from(srsState)
    .where(and(eq(srsState.userId, userId), sql`${srsState.nextDue} <= NOW()`))
}

export async function getSrsState(userId: string, itemId: string) {
  const [state] = await db
    .select()
    .from(srsState)
    .where(and(eq(srsState.userId, userId), eq(srsState.itemId, itemId)))
    .limit(1)
  return state ?? null
}

export async function upsertSrsState(userId: string, itemId: string, state: SrsCardState) {
  await db
    .insert(srsState)
    .values({
      userId,
      itemId,
      difficulty: state.difficulty,
      stability: state.stability,
      lastReview: state.lastReview,
      nextDue: state.nextDue,
      reviewCount: state.reviewCount,
      lapses: state.lapses,
    })
    .onConflictDoUpdate({
      target: [srsState.userId, srsState.itemId],
      set: {
        difficulty: state.difficulty,
        stability: state.stability,
        lastReview: state.lastReview,
        nextDue: state.nextDue,
        reviewCount: state.reviewCount,
        lapses: state.lapses,
      },
    })
}

// ── Topic creation (with content items) ────────────────────────────────────

export interface CreateTopicData {
  slug: string
  title: string
  description?: string
  parentCategory?: string
  userId: string
  contentTypes?: string[]
  specializations?: string
  priority?: number
}

export interface GeneratedItem {
  format: string
  payload: unknown
  subAspect?: string
  difficulty?: string
  sourceHint?: string
  generatedBy?: string
  embedding?: number[]
}

export async function createTopicWithItems(topicData: CreateTopicData, items: GeneratedItem[]) {
  return db.transaction(async (tx) => {
    const [topic] = await tx
      .insert(topics)
      .values({
        slug: topicData.slug,
        title: topicData.title,
        description: topicData.description,
        parentCategory: topicData.parentCategory,
        itemCount: items.length,
      })
      .onConflictDoUpdate({
        target: topics.slug,
        set: { title: topicData.title, itemCount: sql`excluded.item_count` },
      })
      .returning()

    await tx
      .insert(userTopics)
      .values({
        userId: topicData.userId,
        topicId: topic.id,
        contentTypes: topicData.contentTypes ?? ['fact_card', 'quiz', 'mini_story'],
        specializations: topicData.specializations ?? null,
        priority: topicData.priority ?? 1.0,
      })
      .onConflictDoNothing()

    const insertedItems =
      items.length > 0
        ? await tx
            .insert(contentItems)
            .values(
              items.map((item) => ({
                topicId: topic.id,
                format: item.format,
                payload: item.payload as Record<string, unknown>,
                subAspect: item.subAspect,
                difficulty: item.difficulty,
                sourceHint: item.sourceHint,
                generatedBy: item.generatedBy,
                embedding: item.embedding ?? null,
              }))
            )
            .returning()
        : []

    const [job] = await tx
      .insert(generationJobs)
      .values({
        topicId: topic.id,
        requestedBy: topicData.userId,
        status: 'complete',
        itemsGenerated: items.length,
        completedAt: new Date(),
      })
      .returning()

    return { topic, job, items: insertedItems }
  })
}

export async function getLatestJobForTopic(topicId: string) {
  const [job] = await db
    .select()
    .from(generationJobs)
    .where(eq(generationJobs.topicId, topicId))
    .orderBy(desc(generationJobs.createdAt))
    .limit(1)
  return job ?? null
}
