import { NextResponse } from "next/server";
import { z } from "zod";
import { getDbUser } from "@/lib/db-user";
import { prisma } from "@/lib/prisma";
import { buildStats, writeSummary } from "@/lib/interview/report";
import type { Level, Mode } from "@/lib/interview/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const body = z.object({ sessionId: z.string().min(1) });

/*
 * Flow: collect the saved answers -> compute every number in code -> ONE model call writes the summary
 * (if it fails, a summary made from the numbers is used) -> mark the session COMPLETED.
 * Calling it twice just returns the same report. The student may also end early: only answered questions count.
 */
export async function POST(req: Request) {
  const user = await getDbUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const s = await prisma.interviewSession.findFirst({
    where: { id: parsed.data.sessionId, userId: user.id },
    include: { questions: { orderBy: { order: "asc" } } },
  });
  if (!s) return NextResponse.json({ error: "Interview not found" }, { status: 404 });

  const report = (r: {
    overallScore: number | null;
    summary: string | null;
    strengths: string[];
    improvements: string[];
    domainScores: unknown;
  }) =>
    NextResponse.json({
      ok: true,
      sessionId: s.id,
      overallScore: r.overallScore,
      summary: r.summary,
      strengths: r.strengths,
      improvements: r.improvements,
      domainScores: r.domainScores,
      total: s.totalQuestions,
    });

  if (s.status === "COMPLETED") return report(s); // already finished: same report again

  const rows = s.questions.map((q) => ({
    order: q.order,
    topic: q.topic,
    phase: q.phase,
    question: q.question,
    score: q.score,
    rubric: q.rubric,
    missedPoints: q.missedPoints,
    answeredAt: q.answeredAt,
  }));

  const stats = buildStats(rows);
  if (stats.answered === 0)
    return NextResponse.json({ error: "Answer at least one question before finishing" }, { status: 400 });

  const text = await writeSummary({
    mode: s.mode as Mode,
    role: s.role,
    difficulty: s.difficulty as Level | null,
    rows,
    stats,
  });

  const domainScores = JSON.parse(
    JSON.stringify({ topics: stats.topics, phases: stats.phases, rubric: stats.rubric, answered: stats.answered }),
  );

  await prisma.interviewSession.update({
    where: { id: s.id },
    data: {
      status: "COMPLETED",
      endedAt: new Date(),
      overallScore: stats.overallScore,
      summary: text.summary,
      strengths: text.strengths,
      improvements: text.improvements,
      domainScores,
    },
  });

  return report({
    overallScore: stats.overallScore,
    summary: text.summary,
    strengths: text.strengths,
    improvements: text.improvements,
    domainScores,
  });
}
