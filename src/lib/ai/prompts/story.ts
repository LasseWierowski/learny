interface StoryInput {
  topic: string
  subAspect: string
  angle: string
}

export function buildStoryPrompt(input: StoryInput): string {
  return `Erstelle eine Mini-Story (ca. 150 Wörter) für das Thema "${input.topic}" mit dem Fokus: "${input.subAspect}".
Erzählwinkel: ${input.angle}

Antworte NUR mit diesem JSON-Objekt:
{
  "title": "Titel der Geschichte (max. 8 Wörter)",
  "story": "Die Geschichte im Präsens, sinnlich und lebendig, ca. 150 Wörter",
  "historical_accuracy_notes": ["Hinweis zu Faktentreue oder Rekonstruktion (optional)"],
  "themes": ["thema1", "thema2"]
}`
}

export const STORY_SYSTEM_PROMPT = `Du bist ein Autor von kurzen, lebendigen Lerngeschichten. Deine Geschichten sind präzise, sinnlich und verankern Fakten in menschlichen Momenten. Dialoge und Details können plausibel rekonstruiert sein — das ist immer klar zu kennzeichnen. Antworte ausschließlich mit validem JSON.`
