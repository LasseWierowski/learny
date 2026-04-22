interface FactCardInput {
  topic: string
  subAspect: string
  angle: string
  difficulty: string
  learningObjective: string
  sourceHint: string
}

export function buildFactCardPrompt(input: FactCardInput): string {
  return `Erstelle eine Fakten-Karte für das Thema "${input.topic}" mit dem Fokus: "${input.subAspect}".
Winkel: ${input.angle}
Schwierigkeitsgrad: ${input.difficulty}
Lernziel: ${input.learningObjective}
Quellenhinweis: ${input.sourceHint}

Antworte NUR mit diesem JSON-Objekt:
{
  "hook": "Aufmerksamkeitsstarker Einstiegssatz (max. 15 Wörter)",
  "fact": "Kernfakt, präzise und überprüfbar (max. 40 Wörter)",
  "context": "Einordnung/Bedeutung des Fakts (max. 30 Wörter)",
  "source_hint": "Quellenangabe",
  "confidence": "high" | "medium" | "low",
  "tags": ["tag1", "tag2", "tag3"]
}`
}

export const FACT_CARD_SYSTEM_PROMPT = `Du bist ein präziser Fakten-Autor für eine Lern-App. Deine Karten sind klar, prägnant und faktisch korrekt. Keine Spekulation. Antworte ausschließlich mit validem JSON.`
