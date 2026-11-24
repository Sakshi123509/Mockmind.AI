import type { getDocumentProxy } from "unpdf";

type Pdf = Awaited<ReturnType<typeof getDocumentProxy>>;
export type SavedLink = { label: string; url: string };

const KNOWN: [RegExp, string][] = [
  [/linkedin\.com/i, "LinkedIn"],
  [/github\.com/i, "GitHub"],
  [/leetcode\.com/i, "LeetCode"],
  [/codechef\.com/i, "CodeChef"],
  [/geeksforgeeks\.org/i, "GeeksforGeeks"],
  [/hackerrank\.com/i, "HackerRank"],
  [/codeforces\.com/i, "Codeforces"],
  [/kaggle\.com/i, "Kaggle"],
];

// Text extraction only sees the words ("GitHub"). The real addresses live in link annotations.
export async function extractLinks(pdf: Pdf): Promise<SavedLink[]> {
  const out: SavedLink[] = [];
  const seen = new Set<string>();
  try {
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const annots = (await page.getAnnotations()) as { subtype?: string; url?: string }[];
      for (const a of annots) {
        const url = a.url;
        if (a.subtype !== "Link" || !url || !/^https?:\/\//i.test(url)) continue;
        const known = KNOWN.find(([re]) => re.test(url));
        const label = known ? known[1] : new URL(url).hostname.replace(/^www\./, "");
        const key = label.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ label, url });
      }
    }
  } catch (e) {
    console.error("Link extraction failed (continuing without links):", e); // never fail an upload for this
  }
  return out.slice(0, 6);
}