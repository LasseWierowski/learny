# Learny

TikTok-style AI learning feed. Pick any topic, get an infinite multi-format feed — the algorithm learns what sticks.

## Stack

- **Next.js 16** (App Router) + React 19 + Tailwind v4 + shadcn/ui
- **Supabase** (Postgres + pgvector + Auth)
- **Drizzle ORM**
- **AI**: Gemini 2.5 Flash-Lite (primary) · Claude Haiku 4.5 (fallback) · Claude Sonnet 4.6 (planning/judge)
- **Spaced repetition**: FSRS-6 via ts-fsrs

## Getting started

```bash
pnpm install
cp .env.local.example .env.local
# fill in your keys
pnpm dlx drizzle-kit push
pnpm dev
```

Open [http://localhost:3000/feed](http://localhost:3000/feed).

## Environment variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | Supabase Postgres direct connection URL |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |
| `ANTHROPIC_API_KEY` | Anthropic API key |
| `OPENAI_API_KEY` | OpenAI API key (embeddings) |
| `GOOGLE_AI_API_KEY` | Google AI API key (Gemini) |
| `HELICONE_API_KEY` | Helicone for cost monitoring (optional) |
| `POSTHOG_KEY` | PostHog analytics (optional) |
| `DAILY_GEN_BUDGET_USD` | Circuit-breaker budget in USD (default: 20) |

## Project structure

```
src/
├── app/
│   ├── (auth)/login/       # Magic Link auth
│   ├── api/topics/         # POST: create topic + generate first 5 items
│   ├── api/interactions/   # POST: log swipes/saves/quiz answers
│   └── feed/               # Main feed view
├── components/
│   ├── cards/              # FactCard, QuizCard, StoryCard
│   └── feed/               # FeedContainer (scroll-snap)
└── lib/
    ├── ai/                 # Provider abstraction, prompts, generateTopic
    ├── algo/               # Feed ranker + user vector EMA
    ├── db/                 # Drizzle schema (7 tables + pgvector)
    ├── srs/                # FSRS-6 wrapper
    └── supabase/           # Client, server, middleware
```

## Roadmap

- **Phase 1 (now)**: Feed + topic generation + auth scaffold
- **Phase 2**: Images, audio (TTS), share links, premium paywall
- **Phase 3**: React Native app via Expo SDK 55
