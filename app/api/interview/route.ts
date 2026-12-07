import { NextResponse } from "next/server";
import { z } from "zod";
import { getDbUser } from "@/lib/db-user";
import { prisma } from "@/lib/prisma";
import { isRole } from "@/lib/roles";
import { knowledgeCards, resumeChunks } from "@/lib/interview/context";
import { buildBlueprint } from "@/lib/interview/blueprint";

export const runtime = "nodejs";
export const maxDuration = 60;

const body = z.object({
  mode: z.enum(["RESUME", "ROLE", "DSA", "HR"]),
  role: z.string().nullable().optional(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).default("MEDIUM"),
  totalQuestions: z.coerce.number().int().min(5).max(12).default(8),
});

/*
 * Flow: validate -> collect context (resume chunks + knowledge cards) -> ONE model call writes all
 * the questions -> save the session and its questions in one transaction -> return the session id.
 * Nothing is saved until the questions exist, so a failure never leaves a half-made session.
 */
export async function POST(req: Request) {
  const user = await getDbUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Invalid interview settings" },
      { status: 400 },
    );
  const { mode, difficulty, totalQuestions } = parsed.data;

  // only RESUME and ROLE interviews use a role; the value goes into an AI prompt, so it must be a known role
  const usesRole = mode === "RESUME" || mode === "ROLE";
  const role = usesRole
    ? isRole(parsed.data.role)
      ? parsed.data.role
      : isRole(user.targetRole)
        ? user.targetRole
        : "SDE (general)"
    : null;

  const resume = await prisma.resume.findFirst({
    where: { userId: user.id, isActive: true },
    orderBy: { createdAt: "desc" },
    select: { id: true, text: true },
  });
  if (mode === "RESUME" && !resume?.text)
    return NextResponse.json(
      { error: "Upload a resume first" },
      { status: 400 },
    );

  if (role && user.targetRole !== role) {
    await prisma.user.update({
      where: { id: user.id },
      data: { targetRole: role },
    });
  }

  // questions this student saw recently: the model is told not to repeat them
  const recent = await prisma.interviewQuestion.findMany({
    where: {
      session: {
        userId: user.id,
        mode,
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { question: true },
  });
  
  try {
    const [resumeCtx, cards] = await Promise.all([
      mode === "RESUME" && resume?.text
        ? resumeChunks(user.id, resume.text)
        : Promise.resolve([]),
      knowledgeCards({
        mode,
        role: role ?? "SDE (general)",
        difficulty,
        count: totalQuestions,
      }),
    ]);

    const questions = await buildBlueprint({
      mode,
      role,
      difficulty,
      count: totalQuestions,
      resume: resumeCtx,
      cards,
      avoid: recent.map((r) => r.question),
    });

    const sessionId = await prisma.$transaction(async (tx) => {
      // one active interview at a time: an older unfinished one is closed
      await tx.interviewSession.updateMany({
        where: { userId: user.id, status: "IN_PROGRESS" },
        data: { status: "ABANDONED", endedAt: new Date() },
      });

      const session = await tx.interviewSession.create({
        data: {
          userId: user.id,
          resumeId: mode === "RESUME" ? (resume?.id ?? null) : null,
          mode,
          role,
          difficulty,
          totalQuestions: questions.length,
          questions: {
            create: questions.map((q, i) => ({
              order: i + 1,
              phase: q.phase,
              topic: q.topic,
              difficulty: q.difficulty,
              question: q.question,
              expectedAnswer: q.expectedAnswer,
              mustMention: q.mustMention,
              sourceIds: q.sourceIds,
            })),
          },
        },
        select: { id: true },
      });
      return session.id;
    });

    return NextResponse.json({
      sessionId,
      totalQuestions: questions.length,
      grounded: cards.length > 0 || resumeCtx.length > 0, // false = questions came from the model's own knowledge
    });
  } catch (e) {
    console.error("Interview start failed:", e);
    if ((e as { status?: number }).status === 429)
      return NextResponse.json(
        {
          error: "The AI service is busy. Wait about 30 seconds and try again.",
        },
        { status: 429 },
      );
    return NextResponse.json(
      { error: "Could not prepare the interview. Try again." },
      { status: 502 },
    );
  }
}
