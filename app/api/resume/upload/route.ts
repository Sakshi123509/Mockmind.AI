import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
import { getDbUser } from "@/lib/db-user";
import { prisma } from "@/lib/prisma";
import { chunkResume } from "@/lib/resume-chunks";
import { index } from "@/lib/pinecone";
import { extractLinks } from "@/lib/pdf-links";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4MB

export async function POST(req: Request) {
  //PART 1: Authentication and file validation
  const user = await getDbUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "Invalid file" }, { status: 400 });
  }

  if (file.type !== "application/pdf") {
    return NextResponse.json(
      { error: "Invalid file type. Only PDF files are allowed." },
      { status: 400 },
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "File size exceeds the maximum limit of 4MB" },
      { status: 400 },
    );
  }

  //PART 2: PDF Parsing & Text Extraction
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const pdf = await getDocumentProxy(bytes);
    const links = await extractLinks(pdf);
    console.log("links found:", links); // temporary, to see it in the terminal
    const { text: pages } = await extractText(pdf, { mergePages: true });
    const text = (Array.isArray(pages) ? pages.join("\n") : pages).trim();

    if (text.length < 50) {
      return NextResponse.json(
        { error: "Could not read text from this PDF. Is it a scanned image?" },
        { status: 400 },
      );
    }

    //PART 3: Database Operations - Deactivate old resumes and create a new one
    const resume = await prisma.$transaction(async (tx) => {
      await tx.resume.updateMany({
        where: { userId: user.id },
        data: { isActive: false },
      });

      return tx.resume.create({
        data: {
          userId: user.id,
          fileName: file.name.slice(0, 120),
          text,
          links
        },
      });
    });

    // PART 4: Indexing resume text into Pinecone vector database
    let indexed = false;
    try {
      const ns = index.namespace(`resume-${user.id}`);
      try {
        await ns.deleteAll();
      } catch {}

      const chunks = chunkResume(text);
      if (!chunks.length)
        throw new Error("No chunks generated from resume text");

      await ns.upsertRecords({
        records: chunks.map((c, i) => ({
          _id: `${resume.id}-${i}`,
          chunk_text: c.text,
          section: c.section,
          resume_id: resume.id,
          user_id: user.id,
        })),
      });
      indexed = true;
    } catch (e) {
      console.error(
        "Error indexing resume:",
        (e as Error).name,
        (e as Error).message,
      );
    }

    await prisma.resume
      .update({
        where: { id: resume.id },
        data: { indexedAt: indexed ? new Date() : null },
      })
      .catch((e) => console.error("Could not save indexed flag:", e));

    return NextResponse.json({ ok: true, indexed, resumeId: resume.id });
  } catch (e) {
    console.error("Resume upload failed:", e);
    return NextResponse.json(
      { error: "Could not process this resume" },
      { status: 500 },
    );
  }
}
