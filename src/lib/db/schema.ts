import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  real,
  jsonb,
  boolean,
  index,
  primaryKey,
} from 'drizzle-orm/pg-core'
import { vector } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').unique().notNull(),
  handle: text('handle').unique(),
  createdAt: timestamp('created_at').defaultNow(),
  streakCount: integer('streak_count').default(0),
  streakLastDay: timestamp('streak_last_day'),
  profileVec: vector('profile_vec', { dimensions: 1536 }),
  tier: text('tier').default('free'),
  dailyGenBudgetUsed: real('daily_gen_budget_used').default(0),
})

export const topics = pgTable(
  'topics',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').unique().notNull(),
    title: text('title').notNull(),
    description: text('description'),
    parentCategory: text('parent_category'),
    wikipediaUrl: text('wikipedia_url'),
    embedding: vector('embedding', { dimensions: 1536 }),
    itemCount: integer('item_count').default(0),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (t) => ({
    embIdx: index('topic_emb_idx').using('hnsw', t.embedding.op('vector_cosine_ops')),
  })
)

export const userTopics = pgTable(
  'user_topics',
  {
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    topicId: uuid('topic_id').notNull().references(() => topics.id, { onDelete: 'cascade' }),
    addedAt: timestamp('added_at').defaultNow(),
    paused: boolean('paused').default(false),
    masteryLevel: real('mastery_level').default(0),
    priority: real('priority').default(1),
    contentTypes: jsonb('content_types').$type<string[]>().default(['fact_card', 'quiz', 'mini_story']),
    specializations: text('specializations'),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.topicId] }),
  })
)

export const contentItems = pgTable(
  'content_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    topicId: uuid('topic_id').references(() => topics.id),
    format: text('format').notNull(),
    difficulty: text('difficulty'),
    subAspect: text('sub_aspect'),
    angle: text('angle'),
    payload: jsonb('payload').notNull(),
    imageUrl: text('image_url'),
    imageSource: text('image_source'),
    sourceHint: text('source_hint'),
    confidence: text('confidence'),
    judgeScore: real('judge_score'),
    embedding: vector('embedding', { dimensions: 1536 }),
    globalImpressions: integer('global_impressions').default(0),
    globalSaves: integer('global_saves').default(0),
    globalCompletes: integer('global_completes').default(0),
    createdAt: timestamp('created_at').defaultNow(),
    generatedBy: text('generated_by'),
    generationCostUsd: real('generation_cost_usd'),
  },
  (t) => ({
    embIdx: index('content_emb_idx').using('hnsw', t.embedding.op('vector_cosine_ops')),
    topicIdx: index('content_topic_idx').on(t.topicId),
  })
)

export const userInteractions = pgTable(
  'user_interactions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id),
    itemId: uuid('item_id').references(() => contentItems.id),
    kind: text('kind').notNull(),
    dwellMs: integer('dwell_ms'),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (t) => ({
    userTimeIdx: index('inter_user_time_idx').on(t.userId, t.createdAt.desc()),
    itemIdx: index('inter_item_idx').on(t.itemId),
  })
)

export const srsState = pgTable(
  'srs_state',
  {
    userId: uuid('user_id').notNull().references(() => users.id),
    itemId: uuid('item_id').notNull().references(() => contentItems.id),
    difficulty: real('difficulty'),
    stability: real('stability'),
    lastReview: timestamp('last_review'),
    nextDue: timestamp('next_due'),
    reviewCount: integer('review_count').default(0),
    lapses: integer('lapses').default(0),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.itemId] }),
    dueIdx: index('srs_due_idx').on(t.userId, t.nextDue),
  })
)

export const generationJobs = pgTable('generation_jobs', {
  id: uuid('id').primaryKey().defaultRandom(),
  topicId: uuid('topic_id').references(() => topics.id),
  requestedBy: uuid('requested_by').references(() => users.id),
  status: text('status'),
  planJson: jsonb('plan_json'),
  batchId: text('batch_id'),
  itemsGenerated: integer('items_generated').default(0),
  costUsd: real('cost_usd').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  completedAt: timestamp('completed_at'),
})

export type User = typeof users.$inferSelect
export type Topic = typeof topics.$inferSelect
export type UserTopic = typeof userTopics.$inferSelect
export type ContentItem = typeof contentItems.$inferSelect
export type UserInteraction = typeof userInteractions.$inferSelect
export type SrsState = typeof srsState.$inferSelect
export type GenerationJob = typeof generationJobs.$inferSelect
