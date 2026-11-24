import { NextResponse } from "next/server";
import { getDbUser } from "@/lib/db-user";
import { prisma } from "@/lib/prisma";
import { resumeDocSchema } from "@/lib/rewrite";
import { buildResumePdf } from "@/lib/export/pdf";
import type { SavedLink } from "@/lib/pdf-links";

export const runtime = "nodejs";
export const maxDuration = 30;

// "label": shows the words LinkedIn / GitHub (clickable). "url": shows the address (also clickable).
const LINK_STYLE: "label" | "url" = "label";

// only these sites are made clickable, and only if the resume header mentions them
const HEADER_LINKS = ["linkedin", "github"];
const OTHER_SITES = /leetcode|codechef|geeksforgeeks|hackerrank|codeforces|kaggle|vercel|netlify/i;

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
const rank = (l: SavedLink) => HEADER_LINKS.indexOf(l.label.toLowerCase());

export async function GET() {
  const user = await getDbUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resume = await prisma.resume.findFirst({
    where: { userId: user.id, isActive: true },
    orderBy: { createdAt: "desc" },
    select: { fileName: true, rewritten: true, links: true, text: true },
  });
  if (!resume?.rewritten)
    return NextResponse.json({ error: "Rewrite your resume first" }, { status: 404 });

  try {
    const doc = resumeDocSchema.parse(resume.rewritten);

    // 1) links read from the uploaded PDF, 2) profile page links fill any gap
    const fromPdf = (Array.isArray(resume.links) ? (resume.links as SavedLink[]) : []).filter(
      (l) => l?.label && l?.url,
    );
    const fromProfile: SavedLink[] = [];
    if (user.linkedinUrl) fromProfile.push({ label: "LinkedIn", url: user.linkedinUrl });
    if (user.githubUrl) fromProfile.push({ label: "GitHub", url: user.githubUrl });

    const have = new Set(fromPdf.map((l) => l.label.toLowerCase()));
    const head = (resume.text ?? "").slice(0, 400).toLowerCase(); // the header area of the resume

    const all = [...fromPdf, ...fromProfile.filter((l) => !have.has(l.label.toLowerCase()))]
      .filter((l) => HEADER_LINKS.includes(l.label.toLowerCase()) && head.includes(l.label.toLowerCase()))
      .sort((a, b) => rank(a) - rank(b));

    console.log("export links:", { fromPdf: fromPdf.length, fromProfile: fromProfile.length, used: all.map((l) => l.label) });

    // remove the model's plain-text copies of LinkedIn/GitHub and of every other site, then add ours
    const contact = doc.contact
      .flatMap((item) => item.split("|"))
      .map((item) => item.trim())
      .filter((item) => {
        const v = item.toLowerCase();
        return item.length > 0 && !HEADER_LINKS.some((h) => v.includes(h)) && !OTHER_SITES.test(v);
      });

    const links: Record<string, string> = {};
    for (const l of all) {
      contact.push(LINK_STYLE === "url" ? bare(l.url) : l.label);
      links[l.label.toLowerCase()] = l.url;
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