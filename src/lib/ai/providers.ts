import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'
import { GoogleGenAI } from '@google/genai'

function getAnthropic() {
  return new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
    defaultHeaders: process.env.HELICONE_API_KEY
      ? { 'Helicone-Auth': `Bearer ${process.env.HELICONE_API_KEY}` }
      : undefined,
    baseURL: process.env.HELICONE_API_KEY
      ? 'https://anthropic.helicone.ai'
      : undefined,
  })
}

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
}

function getGemini() {
  return new GoogleGenAI({ apiKey: process.env.GOOGLE_AI_API_KEY })
}

export const MODELS = {
  plan: 'claude-sonnet-4-6',
  judge: 'claude-sonnet-4-6',
  primary: 'gemini-2.5-flash-lite-preview-06-17',
  fallback: 'claude-haiku-4-5',
  embedding: 'text-embedding-3-small',
} as const

interface GenerateOptions {
  prompt: string
  systemPrompt?: string
  model?: string
  maxTokens?: number
}

export async function generateWithPrimary(opts: GenerateOptions): Promise<string> {
  const model = opts.model ?? MODELS.primary

  if (model.startsWith('gemini')) {
    const gemini = getGemini()
    const response = await gemini.models.generateContent({
      model,
      contents: opts.prompt,
      config: {
        systemInstruction: opts.systemPrompt,
        maxOutputTokens: opts.maxTokens ?? 1024,
      },
    })
    return response.text ?? ''
  }

  const anthropic = getAnthropic()
  const response = await anthropic.messages.create({
    model,
    max_tokens: opts.maxTokens ?? 1024,
    system: opts.systemPrompt,
    messages: [{ role: 'user', content: opts.prompt }],
  })
  return response.content[0].type === 'text' ? response.content[0].text : ''
}

export async function generateWithFallback(opts: GenerateOptions): Promise<string> {
  try {
    return await generateWithPrimary(opts)
  } catch {
    return generateWithPrimary({ ...opts, model: MODELS.fallback })
  }
}

export async function generatePlan(opts: GenerateOptions): Promise<string> {
  return generateWithPrimary({ ...opts, model: MODELS.plan })
}

export async function embedText(text: string): Promise<number[]> {
  const client = getOpenAI()
  const response = await client.embeddings.create({
    model: MODELS.embedding,
    input: text,
  })
  return response.data[0].embedding
}
