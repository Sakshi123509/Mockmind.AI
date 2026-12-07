import { index } from "@/lib/pinecone";
import type { Chunk, Level, Mode } from "@/lib/interview/types";

/*
 * Role label (the dropdown) -> how its cards are tagged in the knowledge files.
 * Check these against the front matter of your files in content/knowledge/roles.
 */

export const ROLE_TAGS: Record<string, { category: string; roleTag?: string }> =
  {
    "SDE (general)": { category: "CORE_CS" },
    "Frontend Developer": { category: "ROLE", roleTag: "FRONTEND" },
    "MERN Stack Developer": { category: "ROLE", roleTag: "MERN" },
    "Java Full Stack Developer": { category: "ROLE", roleTag: "JAVA" },
    "Backend Developer": { category: "ROLE", roleTag: "BACKEND" },
    "AI Engineer": { category: "ROLE", roleTag: "AI_ENGINEER" },
    "ML Developer": { category: "ROLE", roleTag: "ML_ENGINEER" },
    "DevOps Engineer": { category: "ROLE", roleTag: "DEVOPS" },
    "Data Analyst": { category: "ROLE", roleTag: "ANALYST" },
    "Python Developer": { category: "ROLE", roleTag: "PYTHON" },
    "Android Developer": { category: "ROLE", roleTag: "ANDROID" },
    "QA / SDET": { category: "ROLE", roleTag: "QA_SDET" },
  };

type Hit = { id: string; text: string; topic?: string };
type Raw = {
  _id?: string;
  id?: string;
  fields?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
};

// one Pinecone text search. On any failure we return [] so the interview can still be built.
async function search(
  namespace: string,
  text: string,
  topK: number,
  filter?: object,
): Promise<Hit[]> {
  try {
    const res = await index.namespace(namespace).searchRecords({
      query: { topK, inputs: { text }, ...(filter ? { filter } : {}) },
      fields: ["chunk_text", "topic"],
    });
    // the response shape differs a little between SDK versions: accept both
    const r = res as unknown as { result?: { hits?: Raw[] }; matches?: Raw[] };
    const raw = r.result?.hits ?? r.matches ?? [];
    return raw
      .map((h) => {
        const f = h.fields ?? h.metadata ?? {};
        return {
          id: String(h._id ?? h.id ?? ""),
          text: String(f.chunk_text ?? ""),
          topic: f.topic ? String(f.topic) : undefined,
        };
      })
      .filter((h) => h.id && h.text);
  } catch (e) {
    console.error(
      `Pinecone search failed in "${namespace}":`,
      (e as Error).message,
    );
    return [];
  }
}

const eq = (v: string) => ({ $eq: v });

function dedupe(hits: Hit[], limit: number): Hit[] {
  const seen = new Set<string>();
  const out: Hit[] = [];
  for (const h of hits) {
    if (seen.has(h.id)) continue;
    seen.add(h.id);
    out.push(h);
    if (out.length >= limit) break;
  }
  return out;
}

const label = (prefix: string, hits: Hit[], maxChars: number): Chunk[] =>
  hits.map((h, i) => ({
    label: `${prefix}${i + 1}`,
    id: h.id,
    text: h.text.slice(0, maxChars),
    topic: h.topic,
  }));

/* ---------- the student's own resume (RESUME mode) ---------- */
export async function resumeChunks(
  userId: string,
  resumeText: string,
): Promise<Chunk[]> {
  const ns = `resume-${userId}`;
  const [a, b] = await Promise.all([
    search(ns, "projects built and the technologies used", 3),
    search(ns, "technical skills tools and work experience", 3),
  ]);
  const hits = dedupe([...a, ...b], 6);
  if (hits.length) return label("r", hits, 700);
  // not indexed (or search failed): use the start of the resume text instead
  return [{ label: "r1", id: "", text: resumeText.slice(0, 2500) }];
}

/* ---------- knowledge cards for the chosen mode ---------- */
export async function knowledgeCards(opts: {
  mode: Mode;
  role: string;
  difficulty: Level;
  count: number;
}): Promise<Chunk[]> {
  const { mode, role, difficulty, count } = opts;
  const ns = "knowledge";
  const want = mode === "RESUME" ? 3 : Math.min(count, 7);

  let hits: Hit[] = [];

  if (mode === "ROLE" || mode === "RESUME") {
    const tag = ROLE_TAGS[role] ?? ROLE_TAGS["SDE (general)"];
    const filter = {
      category: eq(tag.category),
      ...(tag.roleTag ? { roleTag: eq(tag.roleTag) } : {}),
    };
    const [a, b] = await Promise.all([
      search(ns, `${role} interview questions on fundamentals`, want, filter),
      search(
        ns,
        `${role} practical scenario and debugging question`,
        want,
        filter,
      ),
    ]);
    hits = dedupe([...a, ...b], want);
    if (!hits.length)
      hits = await search(ns, `${role} interview questions`, want, {
        category: eq(tag.category),
      });
  } else if (mode === "DSA") {
    const variants = [
      "array interview problem",
      "linked list interview problem",
      "stack interview problem",
      "queue interview problem",
      "binary tree interview problem",
      "graph interview problem",
      "hashing interview problem",
      "dynamic programming interview problem",
      "sorting interview problem",
    ];

    const seed = variants[Math.floor(Math.random() * variants.length)];

    const q = `${difficulty.toLowerCase()} ${seed}`;

    hits = await search(ns, q, want, {
      category: eq("DSA"),
      difficulty: eq(difficulty.toLowerCase()),
    });

    if (hits.length < want) {
      hits = dedupe(
        [...hits, ...(await search(ns, q, want, { category: eq("DSA") }))],
        want,
      );
    }
  } else {
    hits = await search(ns, "behavioural HR interview question", want, {
      category: eq("HR"),
    });
  }

  return label("k", hits, 900);
}
