import { z } from "zod";
import { chatJson } from "@/lib/groq"
import type { Level, Mode, Rubric } from "@/lib/interview/types";

export type QRow = {
  order: number;
  topic: string | null;
  phase: string | null;
  question: string;
  score: number | null;
  rubric: unknown;
  missedPoints: string[];
  answeredAt: Date | null;
};

const avg = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const round1 = (n: number) => Math.round(n * 10) / 10;

// every number in the report comes from here, not from the model
export function buildStats(rows: QRow[]) {
  const answered = rows.filter((r) => r.answeredAt && r.score !== null);
  const overallScore = Math.round(avg(answered.map((r) => r.score as number)) * 10); // 0 to 100

  const group = (pick: (r: QRow) => string | null) => {
    const m = new Map<string, number[]>();
    for (const r of answered) {
      const k = pick(r) || "General";
      m.set(k, [...(m.get(k) ?? []), r.score as number]);
    }
    return Object.fromEntries([...m].map(([k, v]) => [k, round1(avg(v))]));
  };

  const dims: (keyof Rubric)[] = ["technical", "approach", "clarity", "relevance"];
  const rubric = Object.fromEntries(
    dims.map((d) => [
      d,
      round1(
        avg(
          answered
            .map((r) => (r.rubric as Partial<Rubric> | null)?.[d])
            .filter((v): v is number => typeof v === "number"),
        ),
      ),
    ]),
  ) as Rubric;

  return {
    overallScore,
    answered: answered.length,
    topics: group((r) => r.topic),
    phases: group((r) => r.phase),
    rubric,
  };
}

// practice readiness, not a hiring prediction
export const readinessLabel = (score: number) =>
  score >= 80
    ? "You are interview-ready for this round."
    : score >= 60
      ? "You are getting there: a few weak areas to fix."
      : "You need more practice before this round.";

const schema = z.object({
  summary: z.string().default("").transform((s) => s.trim().slice(0, 700)),
  strengths: z.array(z.string()).default([]).transform((a) => a.map((s) => s.trim().slice(0, 200)).filter(Boolean).slice(0, 4)),
  improvements: z.array(z.string()).default([]).transform((a) => a.map((s) => s.trim().slice(0, 200)).filter(Boolean).slice(0, 4)),
});

export async function writeSummary(opts: {
  mode: Mode;
  role: string | null;
  difficulty: Level | null;
  rows: QRow[];
  stats: ReturnType<typeof buildStats>;
}): Promise<{ summary: string; strengths: string[]; improvements: string[] }> {
  const { mode, role, difficulty, rows, stats } = opts;
  const label = readinessLabel(stats.overallScore);

  // fallback built from the numbers alone, used if the model fails
  const ranked = Object.entries(stats.topics).sort((a, b) => b[1] - a[1]);
  const fallback = {
    summary: `${label} You answered ${stats.answered} questions and scored ${stats.overallScore} out of 100.`,
    strengths: ranked.slice(0, 2).map(([t, s]) => `${t}: ${s}/10 on average`),
    improvements: ranked.slice(-2).reverse().map(([t, s]) => `${t}: ${s}/10 on average, practise this topic`),
  };

  try {
    const system = `You write the summary of a mock-interview report for a fresher student.
Use ONLY the data given. Do not invent questions, scores or skills. Speak to the student as "you".
This is practice feedback, not a prediction about real hiring.
Reply with JSON only: {"summary":"2 to 3 sentences","strengths":["up to 3 short, specific points"],"improvements":["up to 3 short, specific points"]}`;

    const lines = rows
      .filter((r) => r.answeredAt)
      .map(
        (r) =>
          `Q${r.order} [${r.topic ?? "General"}] ${r.score}/10: "${r.question.slice(0, 90)}"` +
          (r.missedPoints.length ? ` missed: ${r.missedPoints.slice(0, 3).join("; ")}` : ""),
      )
      .join("\n");

    const user =
      `Interview: ${mode}${role ? `, ${role}` : ""}, ${difficulty ?? "MEDIUM"}. Overall ${stats.overallScore}/100, ` +
      `${stats.answered} answered. Technical ${stats.rubric.technical}, approach ${stats.rubric.approach}, ` +
      `clarity ${stats.rubric.clarity}, relevance ${stats.rubric.relevance} (each out of 10).\n\n${lines}`;

    const out = schema.parse(await chatJson({ system, user, maxTokens: 700, temperature: 0.4 }));
    return {
      summary: `${label} ${out.summary}`.trim(),
      strengths: out.strengths.length ? out.strengths : fallback.strengths,
      improvements: out.improvements.length ? out.improvements : fallback.improvements,
    };
  } catch (e) {
    console.error("Report summary failed, using the numbers-only version:", (e as Error).message);
    return fallback;
  }
}