import { NextResponse } from "next/server";
import { getDbUser } from "@/lib/db-user";
import { prisma } from "@/lib/prisma";
import { resumeDocSchema } from "@/lib/rewrite";
import { buildResumePdf } from "@/lib/export/pdf";

export const runtime = "nodejs";
export const maxDuration = 30;

/*
 * "label": shows the words GitHub / LinkedIn, clickable (clean look).
 * "url":   shows the full address, also clickable (safest for ATS parsers that ignore hidden links).
 */
const LINK_STYLE: "label" | "url" = "label";

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");

export async function GET() {
  const user = await getDbUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resume = await prisma.resume.findFirst({
    where: { userId: user.id, isActive: true },
    orderBy: { createdAt: "desc" },
    select: { fileName: true, rewritten: true },
  });
  if (!resume?.rewritten)
    return NextResponse.json({ error: "Rewrite your resume first" }, { status: 404 });

  try {
    // re-validate what we stored, so a bad row can never crash the PDF builder
    const doc = resumeDocSchema.parse(resume.rewritten);

    // Text extraction only sees link LABELS, not the URLs behind them.
    // Use the links saved on the profile page; keep the model's text if there is no saved link.
    const contact = doc.contact.filter((c) => {
      const k = c.toLowerCase();
      if (k.includes("github")) return !user.githubUrl;
      if (k.includes("linkedin")) return !user.linkedinUrl;
      return true;
    });

    const links: Record<string, string> = {};
    if (user.linkedinUrl) {
      contact.push(LINK_STYLE === "url" ? bare(user.linkedinUrl) : "LinkedIn");
      links.linkedin = user.linkedinUrl;
    }
    if (user.githubUrl) {
      contact.push(LINK_STYLE === "url" ? bare(user.githubUrl) : "GitHub");
      links.github = user.githubUrl;
    }

    const bytes = await buildResumePdf({ ...doc, contact: contact.slice(0, 6) }, links);

    const base =
      resume.fileName.replace(/\.pdf$/i, "").replace(/[^a-z0-9 _-]/gi, "").trim().slice(0, 60) ||
      "resume";

    return new NextResponse(Buffer.from(bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${base}-rewritten.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    console.error("Resume export failed:", e);
    return NextResponse.json({ error: "Could not create the PDF" }, { status: 500 });
  }
}