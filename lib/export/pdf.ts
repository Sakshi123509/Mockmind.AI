import { PDFDocument, PDFName, PDFString, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { ResumeDoc } from "@/lib/rewrite";

const W = 595.28; // A4
const H = 841.89;
const INK = rgb(0.08, 0.08, 0.1);
const MUTED = rgb(0.35, 0.37, 0.42);
const ACCENT = rgb(0.04, 0.25, 0.45);

// The built-in PDF fonts only support Latin characters, so map or drop anything else.
const clean = (s: string) =>
  s
    .replace(/[\u2010\u2011\u2012\u2015\u2212]/g, "-") // special hyphens/minus -> normal hyphen
    .replace(/\u00AD/g, "") // soft hyphen
    .replace(/\u2192/g, "->")
    .replace(/[^\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022]/g, "")
    .replace(/\s+/g, " ")
    .trim();

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = clean(text).split(" ").filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(test, size) <= maxWidth) line = test;
    else {
      if (line) lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/* Draw the whole resume once at scale k (1 = normal size). Returns the PDF and its page count. */
async function buildOnce(doc: ResumeDoc, k: number, links: Record<string, string>) {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const M = 42 * k; // page margin
  const BODY = 10 * k;
  const SMALL = 9.5 * k;

  let page: PDFPage = pdf.addPage([W, H]);
  let y = H - M;

  const ensure = (h: number) => {
    if (y - h < M) {
      page = pdf.addPage([W, H]);
      y = H - M;
    }
  };

  const paragraph = (
    text: string,
    opts: { font?: PDFFont; size?: number; color?: ReturnType<typeof rgb> } = {},
  ) => {
    const font = opts.font ?? regular;
    const size = opts.size ?? BODY;
    for (const ln of wrap(text, font, size, W - 2 * M)) {
      ensure(size + 3);
      y -= size + 1;
      page.drawText(ln, { x: M, y, size, font, color: opts.color ?? INK });
      y -= 2 * k;
    }
  };

  const centered = (text: string, font: PDFFont, size: number, color = INK) => {
    const t = clean(text);
    const width = font.widthOfTextAtSize(t, size);
    ensure(size + 4);
    y -= size + 2;
    page.drawText(t, { x: Math.max(M, (W - width) / 2), y, size, font, color });
    y -= 2 * k;
  };

  const heading = (title: string) => {
    ensure(34 * k);
    y -= 10 * k;
    y -= 11 * k;
    page.drawText(clean(title).toUpperCase(), { x: M, y, size: 10.5 * k, font: bold, color: ACCENT });
    y -= 4 * k;
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.7, color: ACCENT });
    y -= 3 * k;
  };

  const bullet = (text: string) => {
    wrap(text, regular, BODY, W - M - (M + 12 * k)).forEach((ln, i) => {
      ensure(BODY + 3);
      y -= BODY + 1;
      if (i === 0) page.drawText("\u2022", { x: M + 3 * k, y, size: BODY, font: regular, color: INK });
      page.drawText(ln, { x: M + 14 * k, y, size: BODY, font: regular, color: INK });
      y -= 2 * k;
    });
  };

  // bold title on the left, dates on the right, optional grey sub-line
  const titleRow = (left: string, right: string, sub?: string) => {
    const size = 10.5 * k;
    ensure(size + 6);
    y -= size + 3 * k;
    page.drawText(clean(left), { x: M, y, size, font: bold, color: INK });
    const r = clean(right);
    if (r) {
      const rw = regular.widthOfTextAtSize(r, SMALL);
      page.drawText(r, { x: W - M - rw, y, size: SMALL, font: regular, color: MUTED });
    }
    y -= 2 * k;
    if (sub) paragraph(sub, { size: SMALL, color: MUTED });
  };

  /* ---------- clickable links ---------- */
  const addLink = (x: number, yy: number, w: number, h: number, url: string) => {
    const ref = pdf.context.register(
      pdf.context.obj({
        Type: "Annot",
        Subtype: "Link",
        Rect: [x, yy, x + w, yy + h],
        Border: [0, 0, 0],
        A: { Type: "Action", S: "URI", URI: PDFString.of(url) },
      }),
    );
    const annots = page.node.Annots();
    if (annots) annots.push(ref);
    else page.node.set(PDFName.of("Annots"), pdf.context.obj([ref]));
  };

  // label ("GitHub") -> saved URL, email -> mailto:, bare domain -> https://
  const linkFor = (item: string): string | null => {
    const t = clean(item);
    const fromMap = links[t.toLowerCase()];
    if (fromMap) return fromMap;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return `mailto:${t}`;
    if (/^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(t)) return /^https?:/i.test(t) ? t : `https://${t}`;
    return null;
  };

  // centred contact line: items separated by " | ", linkable items drawn as links
  const contactRow = (items: string[]) => {
    const size = SMALL;
    const sep = "  |  ";
    const widthOf = (t: string) => regular.widthOfTextAtSize(clean(t), size);
    const sepW = regular.widthOfTextAtSize(sep, size);

    const rows: string[][] = [];
    let cur: string[] = [];
    let curW = 0;
    for (const it of items) {
      const w = widthOf(it);
      if (cur.length && curW + sepW + w > W - 2 * M) {
        rows.push(cur);
        cur = [];
        curW = 0;
      }
      curW += (cur.length ? sepW : 0) + w;
      cur.push(it);
    }
    if (cur.length) rows.push(cur);

    for (const row of rows) {
      const total = row.reduce((a, it, i) => a + widthOf(it) + (i ? sepW : 0), 0);
      ensure(size + 4);
      y -= size + 2;
      let x = Math.max(M, (W - total) / 2);
      row.forEach((it, i) => {
        if (i) {
          page.drawText(sep, { x, y, size, font: regular, color: MUTED });
          x += sepW;
        }
        const t = clean(it);
        const w = widthOf(it);
        const url = linkFor(it);
        page.drawText(t, { x, y, size, font: regular, color: url ? ACCENT : MUTED });
        if (url) {
          page.drawLine({ start: { x, y: y - 1.5 }, end: { x: x + w, y: y - 1.5 }, thickness: 0.5, color: ACCENT });
          addLink(x, y - 3, w, size + 4, url);
        }
        x += w;
      });
      y -= 2 * k;
    }
  };

  /* ---------- header ---------- */
  centered(doc.name, bold, 20 * k, INK);
  if (doc.contact.length) {
    y -= 1 * k;
    contactRow(doc.contact);
  }

  /* ---------- sections ---------- */
  if (doc.summary) {
    heading("Summary");
    paragraph(doc.summary);
  }

  if (doc.skills.length) {
    heading("Skills");
    for (const s of doc.skills) {
      if (!s.items.length) continue;
      paragraph(`${s.label ? s.label + ": " : ""}${s.items.join(", ")}`);
    }
  }

  if (doc.projects.length) {
    heading("Projects");
    for (const p of doc.projects) {
      titleRow(p.title, p.dates, p.org);
      p.bullets.forEach(bullet);
      y -= 2 * k;
    }
  }

  if (doc.experience.length) {
    heading("Experience");
    for (const e of doc.experience) {
      titleRow(e.title, e.dates, e.org);
      e.bullets.forEach(bullet);
      y -= 2 * k;
    }
  }

  if (doc.education.length) {
    heading("Education");
    for (const e of doc.education) {
      titleRow(e.title, e.dates, e.org);
      e.bullets.forEach(bullet);
      y -= 2 * k;
    }
  }

  if (doc.achievements.length) {
    heading("Achievements");
    doc.achievements.forEach(bullet);
  }

  return { pages: pdf.getPageCount(), bytes: await pdf.save() };
}

/* Progressively shorten the lowest-priority content: first bullets, then achievements. */
function trimDoc(doc: ResumeDoc, level: number): ResumeDoc {
  if (level === 0) return doc;
  const L = [
    null,
    { first: 3, rest: 3, edu: 2, ach: 6 },
    { first: 3, rest: 2, edu: 1, ach: 5 },
    { first: 2, rest: 2, edu: 1, ach: 4 },
  ][level]!;

  const entries = (list: ResumeDoc["projects"]) =>
    list.map((e, i) => ({ ...e, bullets: e.bullets.slice(0, i < 2 ? L.first : L.rest) }));

  return {
    ...doc,
    projects: entries(doc.projects),
    experience: entries(doc.experience),
    education: doc.education.map((e) => ({ ...e, bullets: e.bullets.slice(0, L.edu) })),
    achievements: doc.achievements.slice(0, L.ach),
  };
}

/*
 * Aim for one page: for each trim level try font scales 1.00 down to 0.90 (body 10pt -> 9pt).
 * If nothing fits one page, return the smallest attempt (it may be 2 pages).
 */
export async function buildResumePdf(doc: ResumeDoc, links: Record<string, string> = {}): Promise<Uint8Array> {
  let last: Uint8Array | null = null;
  for (let level = 0; level <= 3; level++) {
    const d = trimDoc(doc, level);
    for (let i = 0; i <= 5; i++) {
      const k = 1 - i * 0.02;
      const { pages, bytes } = await buildOnce(d, k, links);
      last = bytes;
      if (pages === 1) return bytes;
    }
  }
  return last!;
}