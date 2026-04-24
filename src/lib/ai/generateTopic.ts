'use server'

import { generatePlan, generateWithFallback, embedText, MODELS } from './providers'
import { buildPlanPrompt, PLAN_SYSTEM_PROMPT } from './prompts/plan'
import { buildFactCardPrompt, FACT_CARD_SYSTEM_PROMPT } from './prompts/factCard'
import { buildQuizPrompt, QUIZ_SYSTEM_PROMPT } from './prompts/quiz'
import { buildStoryPrompt, STORY_SYSTEM_PROMPT } from './prompts/story'

interface PlanItem {
  format: 'fact_card' | 'quiz' | 'mini_story' | 'deep_dive' | 'visual'
  sub_aspect: string
  angle: string
  difficulty: 'easy' | 'medium' | 'hard'
  learning_objective: string
  prerequisites: string[]
  source_hint: string
}

async function fetchWikipediaContext(topic: string): Promise<string> {
  try {
    const searchUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`
    const res = await fetch(searchUrl)
    if (!res.ok) return ''
    const data = await res.json()
    return data.extract ?? ''
  } catch {
    return ''
  }
}

async function generateItem(
  topic: string,
  planItem: PlanItem
): Promise<{ payload: unknown; format: string; generatedBy: string }> {
  let prompt: string
  let systemPrompt: string

  if (planItem.format === 'fact_card') {
    prompt = buildFactCardPrompt({
      topic,
      subAspect: planItem.sub_aspect,
      angle: planItem.angle,
      difficulty: planItem.difficulty,
      learningObjective: planItem.learning_objective,
      sourceHint: planItem.source_hint,
    })
    systemPrompt = FACT_CARD_SYSTEM_PROMPT
  } else if (planItem.format === 'quiz') {
    prompt = buildQuizPrompt({
      topic,
      subAspect: planItem.sub_aspect,
      difficulty: planItem.difficulty,
      learningObjective: planItem.learning_objective,
    })
    systemPrompt = QUIZ_SYSTEM_PROMPT
  } else {
    prompt = buildStoryPrompt({
      topic,
      subAspect: planItem.sub_aspect,
      angle: planItem.angle,
    })
    systemPrompt = STORY_SYSTEM_PROMPT
  }

  const raw = await generateWithFallback({ prompt, systemPrompt, maxTokens: 512 })

  let payload: unknown
  try {
    payload = JSON.parse(raw)
  } catch {
    payload = { raw }
  }

  return {
    payload,
    format: planItem.format,
    generatedBy: MODELS.primary,
  }
}

export interface GeneratedContent {
  topicSlug: string
  plan: PlanItem[]
  firstItems: Array<{
    format: string
    payload: unknown
    subAspect: string
    difficulty: string
    sourceHint: string
    generatedBy: string
    embedding?: number[]
  }>
}

export async function generateTopicContent(topicTitle: string): Promise<GeneratedContent> {
  const slug = topicTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  const wikipediaContext = await fetchWikipediaContext(topicTitle)

  const planRaw = await generatePlan({
    prompt: buildPlanPrompt(topicTitle, wikipediaContext),
    systemPrompt: PLAN_SYSTEM_PROMPT,
    maxTokens: 8192,
  })

  let plan: PlanItem[] = []
  try {
    const jsonMatch = planRaw.match(/\[[\s\S]*\]/)
    if (jsonMatch) plan = JSON.parse(jsonMatch[0])
  } catch (err) {
    console.error('[generateTopic] plan JSON parse failed:', err, '\nRaw (first 500):', planRaw.slice(0, 500))
  }

  if (plan.length === 0) {
    console.error('[generateTopic] plan is empty for topic:', topicTitle, '\nRaw length:', planRaw.length)
    throw new Error(`Plan generation returned 0 items for topic: ${topicTitle}`)
  }

  // Generate 5 first-taste items in parallel
  const firstFive = plan.slice(0, 5)
  const firstItemsRaw = await Promise.all(
    firstFive.map((item) => generateItem(topicTitle, item))
  )

  // Embed first items for ranking
  const firstItems = await Promise.all(
    firstItemsRaw.map(async (item, i) => {
      const textForEmbed = `${topicTitle} ${firstFive[i].sub_aspect} ${firstFive[i].angle}`
      let embedding: number[] | undefined
      try {
        embedding = await embedText(textForEmbed)
      } catch {
        embedding = undefined
      }
      return {
        format: item.format,
        payload: item.payload,
        subAspect: firstFive[i].sub_aspect,
        difficulty: firstFive[i].difficulty,
        sourceHint: firstFive[i].source_hint,
        generatedBy: item.generatedBy,
        embedding,
      }
    })
  )

  return { topicSlug: slug, plan, firstItems }
}
