import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { index } from "@/lib/pinecone";

// adjust if your content folder lives elsewhere (e.g. inside src/)
const ROOT = path.join(process.cwd(), "content", "knowledge");
const NAMESPACE = "knowledge";
const BATCH = 90; // Pinecone allows up to 96 records per call
const CATEGORIES = new Set(["ROLE", "DSA", "HR", "CORE_CS", "RESUME_GUIDE"]);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((e) => {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) return walk(p);
      return Promise.resolve(p.endsWith(".md") ? [p] : []);
    }),
  );
  return nested.flat();
}

function parseFrontMatter(raw: string) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const meta: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: m[2] };
}

async function main() {
  const files = await walk(ROOT);
  if (!files.length) throw new Error(`No .md files found in ${ROOT}`);

  const records: Record<string, string>[] = [];

  for (const file of files) {
    const rel = path.relative(ROOT, file).replace(/\\/g, "/");
    const parsed = parseFrontMatter(await readFile(file, "utf8"));

    if (!parsed || !CATEGORIES.has(parsed.meta.category)) {
      console.warn(`SKIPPED ${rel}: missing or invalid front matter`);
      continue;
    }

    const cards = parsed.body
      .split(/^(?=## )/m)
      .map((c) => c.trim())
      .filter((c) => c.startsWith("## "));

    cards.forEach((card, i) => {
      const heading = card.split("\n")[0].replace(/^##\s*/, "").trim();
      const difficulty = heading.match(/\((easy|medium|hard)\)\s*$/i)?.[1]?.toLowerCase();
      if (card.length > 6000) console.warn(`LONG card (${card.length} chars) in ${rel}: ${heading}`);

      records.push({
        _id: `${rel.replace(/[^a-z0-9]+/gi, "-")}-${i}`,
        chunk_text: card,
        category: parsed.meta.category,
        roleTag: parsed.meta.roleTag || "GENERAL",
        topic: parsed.meta.topic || rel,
        source: rel,
        heading,
        ...(difficulty ? { difficulty } : {}),
      });
    });

    console.log(`${rel}: ${cards.length} cards`);
  }

  if (!records.length) throw new Error("No cards to ingest");

  const ns = index.namespace(NAMESPACE);
  try {
    await ns.deleteAll(); // full re-ingest keeps the namespace in sync with the files
  } catch {}

  for (let i = 0; i < records.length; i += BATCH) {
    await ns.upsertRecords({ records: records.slice(i, i + BATCH) });
    console.log(`Upserted ${Math.min(i + BATCH, records.length)} / ${records.length}`);
    await sleep(1000); // stay under embedding rate limits
  }

  console.log(`Done: ${records.length} cards in namespace "${NAMESPACE}"`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});