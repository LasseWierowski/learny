export function buildPlanPrompt(topic: string, wikipediaContext: string): string {
  return `<task>Erstelle einen 20-Item-Content-Plan für das Lernthema "${topic}".
Ziel: Lerner ohne Vorwissen soll nach allen 20 Items ein solides Grundverständnis haben und motiviert bleiben.</task>

<requirements>
- Format-Mix: 40% fact_card, 25% quiz, 15% mini_story, 10% deep_dive, 10% visual
- Difficulty-Mix: 30% easy, 50% medium, 20% hard (progressiv)
- Angles rotieren: chronologisch, kausal, kontrafaktisch, vergleichend, Persona, Fehlkonzept-Widerlegung, ELI5, Zahl-des-Tages
- Jedes Item hat sub_aspect, prerequisites[], learning_objective
</requirements>

<source_material>
${wikipediaContext}
</source_material>

<output_schema>
Antworte NUR mit einem JSON-Array von genau 20 Objekten. Kein Fließtext davor oder danach. Format:
[
  {
    "format": "fact_card" | "quiz" | "mini_story" | "deep_dive" | "visual",
    "sub_aspect": "string",
    "angle": "string",
    "difficulty": "easy" | "medium" | "hard",
    "learning_objective": "string",
    "prerequisites": ["string"],
    "source_hint": "string"
  }
]
</output_schema>`
}

export const PLAN_SYSTEM_PROMPT = `Du bist ein Lerninhalt-Architekt. Du entwickelst strukturierte, lernwissenschaftlich fundierte Content-Pläne. Deine Pläne sind vielfältig in Format und Perspektive, bauen logisch aufeinander auf und halten das Interesse durch Variation aufrecht. Antworte ausschließlich mit validem JSON.`
