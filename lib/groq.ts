import Groq from "groq-sdk";

export const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
export const MODEL = process.env.GROQ_MODEL ?? "openai/gpt-oss-120b";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// retry once when Groq says "too many tokens this minute" (your plan allows 8,000 per minute)
export async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    const err = e as { status?: number; headers?: Headers };
    if (err.status !== 429) throw e;
    const wait = Math.min(25, Number(err.headers?.get("retry-after") ?? 10));
    await sleep((wait + 1) * 1000);
    return fn();
  }
}

// take the first { to the last } so code fences or a stray sentence do not break parsing
export function extractJson(raw: string): unknown {
  const s = raw
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  const a = s.indexOf("{");
  const b = s.lastIndexOf("}");
  if (a === -1 || b <= a) throw new Error("no JSON object in the reply");
  return JSON.parse(s.slice(a, b + 1));
}

/*
 * Ask the model for JSON. We do NOT use Groq's JSON mode (it rejects replies server-side
 * with json_validate_failed); we parse the text ourselves. Callers validate the shape with zod.
 * API errors (rate limit, auth) are thrown straight away; only unreadable JSON is retried.
 */
export async function chatJson(opts: {
  system: string;
  user: string;
  maxTokens: number;
  attempts?: number;
  temperature?: number;
}): Promise<unknown> {
  const attempts = opts.attempts ?? 2;
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const completion = await withRetry(() =>
        groq.chat.completions.create({
          model: MODEL,
          temperature: opts.temperature ?? (i === 0 ? 0.8 : 0.9),
          max_completion_tokens: opts.maxTokens,
          // "reasoning_effort" exists only for the gpt-oss models; other models reject it
          ...(MODEL.includes("gpt-oss")
            ? ({ reasoning_effort: "low" } as object)
            : {}),
          messages: [
            { role: "system", content: opts.system },
            { role: "user", content: opts.user },
          ],
        }),
      );
      return extractJson(completion.choices[0]?.message?.content ?? "");
    } catch (e) {
      last = e;
      if ((e as { status?: number }).status) throw e;
      console.error(
        `AI reply was not valid JSON (attempt ${i + 1}):`,
        (e as Error).message,
      );
    }
  }
  throw last;
}
