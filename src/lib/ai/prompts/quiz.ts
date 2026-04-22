interface QuizInput {
  topic: string
  subAspect: string
  difficulty: string
  learningObjective: string
}

export function buildQuizPrompt(input: QuizInput): string {
  return `Erstelle eine Quiz-Frage für das Thema "${input.topic}" mit dem Fokus: "${input.subAspect}".
Schwierigkeitsgrad: ${input.difficulty}
Lernziel: ${input.learningObjective}

Antworte NUR mit diesem JSON-Objekt:
{
  "question": "Frage (max. 25 Wörter)",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_index": 0,
  "explanation": "Erklärung der richtigen Antwort (max. 50 Wörter)",
  "common_misconception": "Häufiges Missverständnis, das adressiert wird (optional, max. 30 Wörter)",
  "difficulty": "${input.difficulty}",
  "bloom_level": "remember" | "understand" | "apply" | "analyze"
}`
}

export const QUIZ_SYSTEM_PROMPT = `Du bist ein Lernwissenschaftler und erstellst Multiple-Choice-Fragen mit plausiblen Distraktoren. Die Fragen prüfen echtes Verständnis, nicht triviales Auswendiglernen. Die falschen Optionen sind plausibel aber klar falsch für jemanden der versteht. Antworte ausschließlich mit validem JSON.`
