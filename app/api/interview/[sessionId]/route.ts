import { NextResponse } from "next/server";
import { getDbUser } from "@/lib/db-user";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

/*
 * ONE session: GET /api/interview/<sessionId>
 *
 * Serves both pages:
 *  - while the interview runs: the session, progress, the CURRENT question, and the questions already answered
 *  - after it ends: everything, including the expected answers (for the report)
 * Expected answers and checklists of questions not yet answered are NEVER sent, so nobody can read
 * them in the browser's network tab.
 *
 * Reply shape:  { session, answered, current, questions }   <- NOT { sessions, active }
 * ({ sessions, active } is the history LIST, which lives in app/api/interview/route.ts)
 */
export async function GET(_req: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  try {
    const { sessionId } = await params;
    const user = await getDbUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const s = await prisma.interviewSession.findFirst({
      where: { id: sessionId, userId: user.id }, // a student can only read their own sessions
      include: { questions: { orderBy: { order: "asc" } } },
    });
    if (!s) return NextResponse.json({ error: "Interview not found" }, { status: 404 });

    const finished = s.status !== "IN_PROGRESS";
    const answered = s.questions.filter((q) => q.answeredAt);
    const next = finished ? null : (s.questions.find((q) => !q.answeredAt) ?? null);

    const shape = (q: (typeof s.questions)[number]) => ({
      id: q.id,
      order: q.order,
      phase: q.phase,
      topic: q.topic,
      difficulty: q.difficulty,
      question: q.question,
      answer: q.answer,
      score: q.score,
      feedback: q.feedback,
      missedPoints: q.missedPoints,
      rubric: q.rubric,
      expectedAnswer: q.expectedAnswer, // safe: only sent for answered questions or a finished interview
      mustMention: q.mustMention,
      voiceMetrics: q.voiceMetrics,
      timeTakenSec: q.timeTakenSec,
    });

    return NextResponse.json({
      session: {
        id: s.id,
        mode: s.mode,
        role: s.role,
        difficulty: s.difficulty,
        status: s.status,
        totalQuestions: s.totalQuestions,
        startedAt: s.startedAt,
        endedAt: s.endedAt,
        overallScore: s.overallScore,
        summary: s.summary,
        strengths: s.strengths,
        improvements: s.improvements,
        domainScores: s.domainScores,
      },
      answered: answered.length,
      current: next
        ? { id: next.id, order: next.order, phase: next.phase, topic: next.topic, difficulty: next.difficulty, question: next.question }
        : null,
      questions: (finished ? s.questions : answered).map(shape),
    });
  } catch (e) {
    console.error("Interview GET failed:", e);
    return NextResponse.json({ error: "Could not load the interview" }, { status: 500 });
  }
}