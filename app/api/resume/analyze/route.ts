import { NextResponse } from "next/server";
import { getDbUser } from "@/lib/db-user";
import { prisma } from "@/lib/prisma";
import { analyseResume } from "@/lib/ats";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST() {
  const user = await getDbUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resume = await prisma.resume.findFirst({
    where: { userId: user.id, isActive: true },
    orderBy: { createdAt: "desc" },
  });
  if (!resume?.text)
    return NextResponse.json(
      { error: "Upload a resume first" },
      { status: 404 },
    );

  try {
    const result = await analyseResume(
      resume.text,
      user.targetRole ?? "software Developer",
    );
    await prisma.$transaction([
      prisma.resumeAnalysis.create({
        data: {
          resumeId: resume.id,
          atsScore: result.overallScore,
          feedback: result,
        },
      }),
      prisma.resume.update({
        where: { id: resume.id },
        data: { atsScore: result.overallScore },
      }),
    ]);

    return NextResponse.json(result);
  } catch (e) {
    console.error("ATS analysis failed:", e);
    return NextResponse.json(
      { error: "Could not analyze the resume. try again" },
      { status: 502 },
    );
  }
}
