import OpenAI from 'openai'

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
}

export const MODELS = {
  plan: 'gpt-4o',
  judge: 'gpt-4o',
  primary: 'gpt-4o-mini',
  fallback: 'gpt-4o-mini',
  embedding: 'text-embedding-3-small',
} as const

interface GenerateOptions {
  prompt: string
  systemPrompt?: string
  model?: string
  maxTokens?: number
}

async function generateWithModel(opts: GenerateOptions): Promise<string> {
  const client = getOpenAI()
  const model = opts.model ?? MODELS.primary

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = []
  if (opts.systemPrompt) {
    messages.push({ role: 'system', content: opts.systemPrompt })
  }
  messages.push({ role: 'user', content: opts.prompt })

  const response = await client.chat.completions.create({
    model,
    messages,
    max_tokens: opts.maxTokens ?? 1024,
  })

  return response.choices[0].message.content ?? ''
}

export async function generateWithPrimary(opts: GenerateOptions): Promise<string> {
  return generateWithModel({ ...opts, model: opts.model ?? MODELS.primary })
}

export async function generateWithFallback(opts: GenerateOptions): Promise<string> {
  try {
    return await generateWithModel({ ...opts, model: MODELS.primary })
  } catch {
    return generateWithModel({ ...opts, model: MODELS.fallback })
  }
}

export async function generatePlan(opts: GenerateOptions): Promise<string> {
  return generateWithModel({ ...opts, model: MODELS.plan })
}

export async function embedText(text: string): Promise<number[]> {
  const client = getOpenAI()
  const response = await client.embeddings.create({
    model: MODELS.embedding,
    input: text,
  })
  return response.data[0].embedding
}
