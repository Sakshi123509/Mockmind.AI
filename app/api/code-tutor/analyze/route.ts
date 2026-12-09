// app/api/code-tutor/analyze/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getDbUser } from "@/lib/db-user";
import { generateLesson, toTutorSession } from "@/lib/code-tutor/tutor";
import { LANGUAGES, MAX_CODE_CHARS, PURPOSES } from "@/lib/code-tutor/tutor-types";

export const runtime = "nodejs";
export const maxDuration = 60;

const Body = z.object({
  code: z.string().max(MAX_CODE_CHARS * 2), // hard stop for huge payloads, the exact limit is checked below
  language: z.enum(LANGUAGES).default("Auto-detect"),
  purpose: z.enum(PURPOSES),
  intent: z.string().trim().max(300).optional(),
});

export async function POST(req: Request) {
  const user = await getDbUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  // same line numbering as the page: LF only, no trailing blank lines
  const code = parsed.data.code.replace(/\r\n/g, "\n").replace(/\s+$/, "");
  if (code.trim().length < 10) {
    return NextResponse.json({ error: "Paste at least a few lines of code first." }, { status: 400 });
  }
  if (code.length > MAX_CODE_CHARS) {
    return NextResponse.json({ error: `This code is too long. Keep it under ${MAX_CODE_CHARS} characters.` }, { status: 400 });
  }

  // simple rate limit: 6 lessons per minute per student (protects the Groq quota)
  const recent = await prisma.codeTutorSession.count({
    where: { userId: user.id, createdAt: { gte: new Date(Date.now() - 60_000) } },
  });
  if (recent >= 6) {
    return NextResponse.json({ error: "You are going fast. Wait a minute and try again." }, { status: 429 });
  }

  try {
    const out = await generateLesson({
      code,
      language: parsed.data.language,
      purpose: parsed.data.purpose,
      intent: parsed.data.intent || undefined,
    });

    const row = await prisma.codeTutorSession.create({
      data: {
        userId: user.id,
        title: out.title,
        language: out.language,
        purpose: parsed.data.purpose,
        intent: parsed.data.intent || null,
        code,
        lesson: JSON.parse(JSON.stringify(out.lesson)), // plain JSON, no undefined values
        hasBugs: out.hasBugs,
        conceptTags: out.conceptTags,
      },
    });

    return NextResponse.json({ session: toTutorSession(row) });
  } catch (e) {
    const status = (e as { status?: number }).status;
    console.error("Code tutor failed:", e);
    if (status === 429) {
      return NextResponse.json({ error: "The tutor is busy right now. Try again in a minute." }, { status: 429 });
    }
    if (status === 401 || status === 403 || status === 404) {
      return NextResponse.json(
        { error: "The tutor service is not set up correctly (check GROQ_API_KEY and GROQ_MODEL)." },
        { status: 502 },
      );
    }
    return NextResponse.json({ error: "The tutor could not read this code. Please try again." }, { status: 502 });
  }
}