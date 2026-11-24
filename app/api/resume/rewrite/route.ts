import { NextResponse } from "next/server";
import { getDbUser } from "@/lib/db-user";
import { prisma } from "@/lib/prisma";
import { rewriteResume } from "@/lib/rewrite";
import { isRole } from "@/lib/roles";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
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

  // only accept known roles: the value goes into an AI prompt
  const body = await req.json().catch(() => ({}));
  const role = isRole(body?.role)
    ? body.role
    : (user.targetRole ?? "SDE (general)");

  try {
    const doc = await rewriteResume(resume.text, role);

    await prisma.resume.update({
      where: { id: resume.id },
      data: { rewritten: JSON.parse(JSON.stringify(doc)) },
    });

    return NextResponse.json({ ok: true, role });
  } catch (e) {
    console.error("Resume rewrite failed:", e);
    if ((e as { status?: number }).status === 429)
      return NextResponse.json(
        {
          error: "The AI service is busy. Wait about 30 seconds and try again.",
        },
        { status: 429 },
      );
    return NextResponse.json(
      { error: "Could not rewrite the resume. Try again." },
      { status: 502 },
    );
  }
}
