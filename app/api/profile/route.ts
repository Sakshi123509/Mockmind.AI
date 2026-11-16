import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDbUser } from "@/lib/db-user";

// string -> trimmed string (or null if empty); anything else -> undefined (field left untouched)
const clean = (v: unknown, max = 200) =>
  typeof v === "string" ? v.trim().slice(0, max) || null : undefined;

// Accepts https links on the exact host or its subdomains (www.github.com, in.linkedin.com)
const hostOk = (v: string | null | undefined, host: string) => {
  if (!v) return true; // empty is allowed
  try {
    const u = new URL(v);
    return (
      u.protocol === "https:" &&
      (u.hostname === host || u.hostname.endsWith("." + host))
    );
  } catch {
    return false;
  }
};

export async function GET() {
  const user = await getDbUser(); // creates the row if it doesn't exist yet
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resume = await prisma.resume.findFirst({
    where: { userId: user.id, isActive: true },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      fileName: true,
      createdAt: true,
      analyses: {
        select: { atsScore: true, feedback:true },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  return NextResponse.json({
    targetRole: user.targetRole,
    githubUrl: user.githubUrl,
    linkedinUrl: user.linkedinUrl,
    requirePhone: false, // set true to also require a phone number to unlock the dashboard
    resume,
  });
}

export async function PATCH(req: Request) {
  const user = await getDbUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let b: Record<string, unknown>;
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== "object") throw new Error("bad body");
    b = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  const githubUrl = clean(b.githubUrl);
  const linkedinUrl = clean(b.linkedinUrl);
  const firstName = clean(b.firstName, 50);
  const lastName = clean(b.lastName, 50);

  if (!hostOk(githubUrl, "github.com"))
    return NextResponse.json(
      { error: "Enter a valid GitHub profile URL" },
      { status: 400 },
    );

  if (!hostOk(linkedinUrl, "linkedin.com"))
    return NextResponse.json(
      { error: "Enter a valid LinkedIn profile URL" },
      { status: 400 },
    );
    
  await prisma.user.update({
    where: { id: user.id },
    data: {
      firstName,
      lastName,
      targetRole: clean(b.targetRole, 80),
      githubUrl,
      linkedinUrl,
    },
  });

  return NextResponse.json({ ok: true });
}

/*import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { userId } = await auth();
  if (!userId)
    return NextResponse.json(
      { session: false, error: "Not signed in" },
      { status: 401 },
    );

  const clerkUser=await currentUser();
  const email=clerkUser?.emailAddresses[0]?.emailAddress ?? null;

  const user= await prisma.user.findUnique({
    where: { clerkId: userId },
  });
}
*/
