import { generateWithPrimary } from './providers'

export async function detectParentCategory(title: string): Promise<string> {
  try {
    const raw = await generateWithPrimary({
      prompt: `Topic: "${title}"`,
      systemPrompt:
        'Identify the single broad category this topic belongs to. Reply with ONLY the category name — max 4 words, same language as the input topic, no quotes, no punctuation, no explanation.',
      maxTokens: 20,
    })
    return raw.trim().replace(/['".,!?]/g, '').trim() || title
  } catch {
    return title
  }
}
