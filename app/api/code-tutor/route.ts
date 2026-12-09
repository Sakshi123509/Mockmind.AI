// app/api/code-tutor/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDbUser } from "@/lib/db-user";

export const runtime = "nodejs";

export async function GET() {
  const user = await getDbUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await prisma.codeTutorSession.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 30,
    select: { id: true, title: true, language: true, purpose: true, hasBugs: true, createdAt: true },
  });

  return NextResponse.json({
    sessions: rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
  });
}