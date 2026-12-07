import { NextResponse } from "next/server";
import { z } from "zod";
import { getDbUser } from "@/lib/db-user";
import { prisma } from "@/lib/prisma";
import { evaluateAnswer } from "@/lib/interview/evaluate";
import type { Level, Mode } from "@/lib/interview/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const body = z.object({
  sessionId: z.string().min(1),
  questionId: z.string().min(1),
  answer: z.string().max(4000),
  inputMode: z.enum(["voice", "text"]).optional(),
  timeTakenSec: z.number().int().min(0).max(3600).optional(),
  voiceMetrics: z.record(z.string(), z.unknown()).optional(),
});

/*
 * Flow: check the student owns the session -> check this is the NEXT unanswered question
 * -> ONE model call scores the answer -> save it -> tell the client what is left.
 * The save only happens if the question is still unanswered, so a double click cannot score it twice.
 */
export async function POST(req: Request) {
  const user = await getDbUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid answer" }, { status: 400 });
  const { sessionId, questionId, answer, inputMode, timeTakenSec, voiceMetrics } = parsed.data;

  const session = await prisma.interviewSession.findFirst({
    where: { id: sessionId, userId: user.id },
    select: { id: true, mode: true, status: true },
  });
  if (!session) return NextResponse.json({ error: "Interview not found" }, { status: 404 });
  if (session.status !== "IN_PROGRESS")
    return NextResponse.json({ error: "This interview has already ended" }, { status: 409 });

  const q = await prisma.interviewQuestion.findFirst({ where: { id: questionId, sessionId } });
  if (!q) return NextResponse.json({ error: "Question not found" }, { status: 404 });

  const remainingNow = () => prisma.interviewQuestion.count({ where: { sessionId, answeredAt: null } });
  const result = (r: { score: number | null; feedback: string | null; missedPoints: string[]; rubric: unknown }, remaining: number) =>
    NextResponse.json({
      ok: true,
      score: r.score,
      feedback: r.feedback,
      missedPoints: r.missedPoints,
      rubric: r.rubric,
      expectedAnswer: q.expectedAnswer, // the answer is saved now, so it is safe to show
      mustMention: q.mustMention,
      remaining,
      done: remaining === 0,
    });

  // already answered (a double click or a retry): return what was saved
  if (q.answeredAt) return result(q, await remainingNow());

  // questions are answered in order
  const earlierOpen = await prisma.interviewQuestion.count({
    where: { sessionId, order: { lt: q.order }, answeredAt: null },
  });
  if (earlierOpen > 0)
    return NextResponse.json({ error: "Answer the questions in order" }, { status: 409 });

  try {
    const ev = await evaluateAnswer(
      {
        question: q.question,
        expectedAnswer: q.expectedAnswer,
        mustMention: q.mustMention,
        difficulty: q.difficulty as Level | null,
        mode: session.mode as Mode,
      },
      answer,
    );

    const saved = await prisma.interviewQuestion.updateMany({
      where: { id: q.id, answeredAt: null }, // only if nobody saved an answer in the meantime
      data: {
        answer,
        answeredAt: new Date(),
        score: ev.score,
        rubric: JSON.parse(JSON.stringify(ev.rubric)),
        feedback: ev.feedback,
        missedPoints: ev.missedPoints,
        ...(inputMode ? { inputMode } : {}),
        ...(timeTakenSec !== undefined ? { timeTakenSec } : {}),
        ...(voiceMetrics ? { voiceMetrics: JSON.parse(JSON.stringify(voiceMetrics)) } : {}),
      },
    });

    if (saved.count === 0) {
      const fresh = await prisma.interviewQuestion.findUnique({ where: { id: q.id } });
      return result(fresh ?? q, await remainingNow());
    }

    return result(ev, await remainingNow());
  } catch (e) {
    console.error("Answer evaluation failed:", e);
    if ((e as { status?: number }).status === 429)
      return NextResponse.json(
        { error: "The AI service is busy. Wait about 30 seconds and send your answer again." },
        { status: 429 },
      );
    // nothing was saved, so the student can simply send the answer again
    return NextResponse.json({ error: "Could not score your answer. Send it again." }, { status: 502 });
  }
}
