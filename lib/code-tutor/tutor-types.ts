// lib/tutor-types.ts
// Shared by the Code Tutor page (client) and the API routes / lib/tutor.ts (server).
// Keep this file free of server-only imports (no Prisma, no Groq) so the page can import it.

export const PURPOSES = ["EXPLAIN", "FIND_ERRORS", "DSA_WALKTHROUGH"] as const;
export type Purpose = (typeof PURPOSES)[number];

export const LANGUAGES = [
  "Auto-detect",
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "C++",
  "C",
  "Go",
  "SQL",
] as const;
export type Language = (typeof LANGUAGES)[number];

export const MAX_CODE_CHARS = 12000;

/** One step of the line-by-line walkthrough. `lines` looks like "3-5" or "7". */
export type LessonStep = { title: string; explain: string; lines?: string };

/** A bug or weakness found in the code. */
export type LessonIssue = {
  severity: "bug" | "warning" | "style";
  line?: number;
  title: string;
  why: string; // why it is a problem
  fix: string; // how to fix it, in one or two sentences
};

export type Lesson = {
  summary: string; // 2 to 3 plain-English sentences
  steps: LessonStep[];
  issues: LessonIssue[]; // empty when the code is fine
  fixedCode: string | null; // only when issues exist
  complexity: { time: string; space: string; note?: string } | null; // mainly for DSA
  keyConcepts: { term: string; meaning: string }[];
  interviewAnswer: string; // how to explain this code in an interview, speakable
  spokenExplanation: string; // teacher-style script that is read aloud
  followUps: string[]; // questions an interviewer could ask next
};

export type TutorSession = {
  id: string;
  title: string;
  language: string;
  purpose: Purpose;
  intent: string | null;
  code: string;
  lesson: Lesson;
  hasBugs: boolean;
  conceptTags: string[];
  createdAt: string;
};

export type TutorListItem = Pick<TutorSession, "id" | "title" | "language" | "purpose" | "hasBugs" | "createdAt">;

/* ----- API contract used by the page -----
   POST   /api/code-tutor/analyze   body { code, language, purpose, intent? }   -> { session: TutorSession }
   GET    /api/code-tutor                                                       -> { sessions: TutorListItem[] }
   GET    /api/code-tutor/[id]                                                  -> { session: TutorSession }
   DELETE /api/code-tutor/[id]                                                  -> { ok: true }
*/