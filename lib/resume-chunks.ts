export type ResumeChunk = { section: string; text: string };

const HEADING =
  /^(summary|profile|objective|education|skills|technical skills|projects?|experience|work experience|internships?|certifications?|achievements|awards|extracurriculars?)\s*:?\s*$/i;

const MAX = 1200; // characters per chunk
const OVERLAP = 150; // shared characters between neighbouring chunks

export function chunkResume(text: string): ResumeChunk[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // 1. split by headings
  const sections: { section: string; body: string[] }[] = [];
  let cur = { section: "general", body: [] as string[] };
  for (const line of lines) {
    if (HEADING.test(line)) {
      if (cur.body.length) sections.push(cur);
      cur = { section: line.replace(/:$/, "").trim().toLowerCase(), body: [] };
    } else {
      cur.body.push(line);
    }
  }
  if (cur.body.length) sections.push(cur);

  // 2. cut long sections into overlapping pieces
  const out: ResumeChunk[] = [];
  for (const s of sections) {
    const body = s.body.join("\n");
    let start = 0;
    while (start < body.length) {
      const piece = body.slice(start, start + MAX).trim();
      if (piece.length > 20)
        out.push({ section: s.section, text: `${s.section}\n${piece}` });
      if (start + MAX >= body.length) break;
      start += MAX - OVERLAP;
    }
  }
  return out;
}
