"use client";
// app/(app)/code-tutor/page.tsx
// Phase 3: paste code, pick what you need (explain / find errors / DSA walkthrough),
// get a lesson: summary, line-by-line steps, issues, fixed code, interview answer, spoken explanation.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  Bug,
  Check,
  Clipboard,
  Clock,
  Copy,
  Eraser,
  GitBranch,
  Lightbulb,
  Loader2,
  MessageCircle,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  type LucideIcon,
} from "lucide-react";
import {
  LANGUAGES,
  MAX_CODE_CHARS,
  type Language,
  type LessonIssue,
  type Purpose,
  type TutorListItem,
  type TutorSession,
} from "@/lib/code-tutor/tutor-types";

import "./code-tutor.css";

/* ───────── static data ───────── */
const MODES: { id: Purpose; title: string; text: string; icon: LucideIcon }[] = [
  { id: "EXPLAIN", title: "Explain it", text: "What does this code do, step by step?", icon: BookOpen },
  { id: "FIND_ERRORS", title: "Find errors", text: "Spot the bugs and get a fixed version.", icon: Bug },
  { id: "DSA_WALKTHROUGH", title: "DSA walkthrough", text: "Logic, complexity and interview follow-ups.", icon: GitBranch },
];
const PURPOSE_LABEL: Record<Purpose, string> = {
  EXPLAIN: "Explain",
  FIND_ERRORS: "Find errors",
  DSA_WALKTHROUGH: "DSA walkthrough",
};
const LOADING: Record<Purpose, string[]> = {
  EXPLAIN: ["Reading your code...", "Working out what each part does...", "Writing the lesson..."],
  FIND_ERRORS: ["Reading your code...", "Tracing it line by line...", "Looking for bugs and edge cases..."],
  DSA_WALKTHROUGH: ["Reading your code...", "Finding the core idea...", "Working out the complexity..."],
};
const EXAMPLES: { label: string; language: Language; purpose: Purpose; intent: string; code: string }[] = [
  {
    label: "Buggy JavaScript",
    language: "JavaScript",
    purpose: "FIND_ERRORS",
    intent: "Return the sum of all even numbers in the array",
    code: `function sumEven(nums) {
  let total;
  for (let i = 0; i <= nums.length; i++) {
    if (nums[i] % 2 = 0) {
      total += nums[i];
    }
  }
  return total;
}`,
  },
  {
    label: "Binary search",
    language: "Python",
    purpose: "DSA_WALKTHROUGH",
    intent: "",
    code: `def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
  },
  {
    label: "React hook",
    language: "JavaScript",
    purpose: "EXPLAIN",
    intent: "",
    code: `function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}`,
  },
];

/* ───────── helpers ───────── */
type Range = [number, number];
type Marks = Record<number, LessonIssue["severity"]>;

// "3-5" -> [3, 5], "7" -> [7, 7]
function parseRange(s?: string): Range | null {
  if (!s) return null;
  const two = s.match(/(\d+)\D+(\d+)/);
  if (two) {
    const a = Number(two[1]);
    const b = Number(two[2]);
    return [Math.min(a, b), Math.max(a, b)];
  }
  const one = s.match(/\d+/);
  return one ? [Number(one[0]), Number(one[0])] : null;
}

const toItem = (s: TutorSession): TutorListItem => ({
  id: s.id,
  title: s.title,
  language: s.language,
  purpose: s.purpose,
  hasBugs: s.hasBugs,
  createdAt: s.createdAt,
});

const shortDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
const fullDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

// read long text aloud in sentence-sized pieces (browsers cut off long utterances)
function useSpeaker() {
  const [which, setWhich] = useState<string | null>(null);
  const tokenRef = useRef(0);

  const stop = useCallback(() => {
    tokenRef.current += 1;
    window.speechSynthesis?.cancel();
    setWhich(null);
  }, []);

  const speak = useCallback((id: string, text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const token = ++tokenRef.current;
    const parts = text.match(/[^.!?\n]+[.!?]*/g)?.map((p) => p.trim()).filter(Boolean) ?? [text];
    const voices = synth.getVoices();
    const voice = voices.find((v) => v.lang === "en-IN") ?? voices.find((v) => v.lang.startsWith("en"));
    setWhich(id);
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = "en-IN";
      u.rate = 0.97;
      if (voice) u.voice = voice;
      if (i === parts.length - 1) {
        const end = () => {
          if (tokenRef.current === token) setWhich(null);
        };
        u.onend = end;
        u.onerror = end;
      }
      synth.speak(u);
    });
  }, []);

  useEffect(
    () => () => {
      tokenRef.current += 1;
      window.speechSynthesis?.cancel();
    },
    [],
  );

  return { which, speak, stop };
}

/* ───────── small components ───────── */

// code box with line numbers; Tab indents, Ctrl/Cmd+Enter submits, Esc then Tab leaves the box
function Editor({ value, onChange, onSubmit }: { value: string; onChange: (v: string) => void; onSubmit: () => void }) {
  const gutter = useRef<HTMLPreElement>(null);
  const escaped = useRef(false);
  const count = value.split("\n").length;
  const nums = useMemo(() => Array.from({ length: Math.max(count, 14) }, (_, i) => i + 1).join("\n"), [count]);

  return (
    <div className="ct-editor">
      <pre className="ct-gutter" ref={gutter} aria-hidden="true">
        {nums}
      </pre>
      <textarea
        className="ct-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={(e) => {
          if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
        }}
        onBlur={() => {
          escaped.current = false;
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") escaped.current = true;
          if (e.key === "Tab" && !e.shiftKey) {
            if (escaped.current) {
              escaped.current = false;
              return; // let focus move on
            }
            e.preventDefault();
            const t = e.currentTarget;
            t.setRangeText("  ", t.selectionStart, t.selectionEnd, "end");
            onChange(t.value);
          }
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            onSubmit();
          }
        }}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        wrap="off"
        placeholder="Paste your code here"
        aria-label="Your code"
      />
    </div>
  );
}

// read-only code with line numbers, a highlighted range and bug markers
function CodeView({ code, active, marks }: { code: string; active: Range | null; marks?: Marks }) {
  const lines = code.split("\n");
  return (
    <div className="ct-code">
      {lines.map((text, i) => {
        const n = i + 1;
        const on = active !== null && n >= active[0] && n <= active[1];
        const m = marks?.[n];
        return (
          <div key={i} id={`ct-l${n}`} className={`ct-line${on ? " on" : ""}${m ? ` ${m}` : ""}`}>
            <span className="ct-ln">{n}</span>
            <span className="ct-lt">{text || " "}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ───────── page ───────── */
export default function CodeTutorPage() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState<Language>("Auto-detect");
  const [purpose, setPurpose] = useState<Purpose>("EXPLAIN");
  const [intent, setIntent] = useState("");

  const [session, setSession] = useState<TutorSession | null>(null);
  const [history, setHistory] = useState<TutorListItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [msgIdx, setMsgIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [tab, setTab] = useState<"original" | "fixed">("original");
  const [active, setActive] = useState<Range | null>(null);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const lessonRef = useRef<HTMLDivElement>(null);
  const speaker = useSpeaker();

  /* ----- history (a bonus: the page works even if this call fails) ----- */
  useEffect(() => {
    let off = false;
    fetch("/api/code-tutor", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => !off && j?.sessions && setHistory(j.sessions as TutorListItem[]))
      .catch(() => undefined);
    return () => {
      off = true;
    };
  }, []);

  // rotate the loading message while the tutor works
  useEffect(() => {
    if (!busy) return;
    setMsgIdx(0);
    const id = window.setInterval(() => setMsgIdx((i) => i + 1), 2600);
    return () => window.clearInterval(id);
  }, [busy]);

  /* ----- actions ----- */
  async function analyze() {
    if (busy) return;
    if (code.trim().length < 10) return setError("Paste at least a few lines of code first.");
    if (code.length > MAX_CODE_CHARS) return setError(`This code is too long. Keep it under ${MAX_CODE_CHARS} characters.`);

    setBusy(true);
    setError(null);
    speaker.stop();
    try {
      const res = await fetch("/api/code-tutor/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, purpose, intent: intent.trim() || undefined }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "The tutor could not read this code. Please try again.");
      const s = j.session as TutorSession;
      setSession(s);
      setTab("original");
      setActive(null);
      setActiveKey(null);
      setHistory((h) => [toItem(s), ...h.filter((x) => x.id !== s.id)].slice(0, 30));
      requestAnimationFrame(() => lessonRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function openSession(id: string) {
    if (busy) return;
    setError(null);
    speaker.stop();
    try {
      const res = await fetch(`/api/code-tutor/${id}`, { cache: "no-store" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Could not open this lesson.");
      const s = j.session as TutorSession;
      setSession(s);
      setCode(s.code);
      setLanguage((LANGUAGES as readonly string[]).includes(s.language) ? (s.language as Language) : "Auto-detect");
      setPurpose(s.purpose);
      setIntent(s.intent ?? "");
      setTab("original");
      setActive(null);
      setActiveKey(null);
      requestAnimationFrame(() => lessonRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function removeSession(id: string) {
    try {
      const res = await fetch(`/api/code-tutor/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not delete this lesson.");
      setHistory((h) => h.filter((x) => x.id !== id));
      if (session?.id === id) setSession(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function loadExample(i: number) {
    const ex = EXAMPLES[i];
    setCode(ex.code);
    setLanguage(ex.language);
    setPurpose(ex.purpose);
    setIntent(ex.intent);
    setError(null);
  }

  async function pasteFromClipboard() {
    try {
      setCode(await navigator.clipboard.readText());
      setError(null);
    } catch {
      setError("Could not read the clipboard. Paste with Ctrl+V instead.");
    }
  }

  async function copy(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1600);
    } catch {
      setError("Could not copy to the clipboard.");
    }
  }

  function focusLines(key: string, range: Range | null) {
    if (activeKey === key) {
      setActive(null);
      setActiveKey(null);
      return;
    }
    setTab("original");
    setActive(range);
    setActiveKey(key);
    if (range) document.getElementById(`ct-l${range[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ----- derived ----- */
  const lesson = session?.lesson ?? null;
  const marks = useMemo<Marks>(() => {
    const m: Marks = {};
    const rank = { style: 0, warning: 1, bug: 2 } as const;
    for (const it of lesson?.issues ?? []) {
      if (!it.line) continue;
      const cur = m[it.line];
      if (!cur || rank[it.severity] > rank[cur]) m[it.line] = it.severity;
    }
    return m;
  }, [lesson]);

  const spokenText = lesson
    ? lesson.spokenExplanation?.trim() ||
      [lesson.summary, ...lesson.steps.map((s) => `${s.title}. ${s.explain}`)].join(" ")
    : "";
  const messages = LOADING[purpose];
  const canSubmit = code.trim().length >= 10 && !busy;

  /* ───────── render ───────── */
  return (
    <main className="container-x ct-page">
      <header className="ct-head fade-up">
        <span className="chip">
          <Sparkles size={14} aria-hidden="true" /> Phase 3 · Code Tutor
        </span>
        <h1 className="display">
          Paste code. Get a <span className="gradient-text">teacher</span> for it.
        </h1>
        <p>
          Understand what code does, find the bugs, and learn how to explain it in an interview. Press Ctrl+Enter to
          analyse.
        </p>
      </header>

      <div className="ct-grid">
        {/* ───────── left: your code ───────── */}
        <div className="ct-left">
          <section className="ct-card fade-up">
            <fieldset className="ct-modes">
              <legend className="ct-label">What do you need?</legend>
              {MODES.map(({ id, title, text, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  className={`ct-mode${purpose === id ? " on" : ""}`}
                  aria-pressed={purpose === id}
                  onClick={() => setPurpose(id)}
                >
                  <Icon size={18} aria-hidden="true" />
                  <b>{title}</b>
                  <span>{text}</span>
                </button>
              ))}
            </fieldset>

            <div className="ct-row2">
              <div className="ct-field">
                <label className="ct-label" htmlFor="ct-lang">
                  Language
                </label>
                <select id="ct-lang" className="ct-input" value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div className="ct-field grow">
                <label className="ct-label" htmlFor="ct-intent">
                  What should it do? <small>(optional)</small>
                </label>
                <input
                  id="ct-intent"
                  className="ct-input"
                  maxLength={300}
                  value={intent}
                  onChange={(e) => setIntent(e.target.value)}
                  placeholder="e.g. Return the largest number in a list"
                />
              </div>
            </div>

            <div className="ct-field">
              <div className="ct-editor-head">
                <span className="ct-label">Your code</span>
                <div className="ct-tools">
                  <button type="button" className="ct-link" onClick={pasteFromClipboard}>
                    <Clipboard size={14} /> Paste
                  </button>
                  <button type="button" className="ct-link" onClick={() => setCode("")} disabled={!code}>
                    <Eraser size={14} /> Clear
                  </button>
                </div>
              </div>
              <Editor value={code} onChange={setCode} onSubmit={analyze} />
              <div className="ct-meta">
                <span className={code.length > MAX_CODE_CHARS ? "over" : ""}>
                  {code.length.toLocaleString()} / {MAX_CODE_CHARS.toLocaleString()} characters
                </span>
                <span>{code ? code.split("\n").length : 0} lines</span>
              </div>
            </div>

            <div className="ct-examples">
              <span>Try an example:</span>
              {EXAMPLES.map((ex, i) => (
                <button key={ex.label} type="button" className="ct-pill" onClick={() => loadExample(i)}>
                  {ex.label}
                </button>
              ))}
            </div>

            {error && (
              <p className="ct-error" role="alert">
                {error}
              </p>
            )}

            <button type="button" className="ct-go" onClick={analyze} disabled={!canSubmit}>
              {busy ? <Loader2 size={18} className="ct-spin" /> : <Sparkles size={18} />}
              {busy ? "Analysing..." : "Analyse my code"}
            </button>
          </section>

          {history.length > 0 && (
            <section className="ct-card ct-history fade-up" style={{ ["--d" as string]: ".08s" }}>
              <h2 className="display">Recent lessons</h2>
              <ul>
                {history.map((h) => (
                  <li key={h.id} className={session?.id === h.id ? "on" : ""}>
                    <button type="button" className="ct-hitem" onClick={() => openSession(h.id)}>
                      <span className="ct-htitle">{h.title}</span>
                      <span className="ct-hmeta">
                        {h.language} · {PURPOSE_LABEL[h.purpose]} · {shortDate(h.createdAt)}
                      </span>
                    </button>
                    {h.hasBugs && <span className="ct-dot" title="Bugs were found" aria-label="Bugs were found" />}
                    <button
                      type="button"
                      className="ct-icon"
                      onClick={() => removeSession(h.id)}
                      aria-label={`Delete lesson ${h.title}`}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* ───────── right: the lesson ───────── */}
        <div className="ct-right" ref={lessonRef}>
          {busy && (
            <section className="ct-card ct-loading" role="status" aria-live="polite">
              <Loader2 size={22} className="ct-spin" />
              <p>{messages[Math.min(msgIdx, messages.length - 1)]}</p>
              <div className="ct-skel" style={{ width: "92%" }} />
              <div className="ct-skel" style={{ width: "78%" }} />
              <div className="ct-skel" style={{ width: "86%" }} />
              <div className="ct-skel tall" />
            </section>
          )}

          {!busy && !lesson && (
            <section className="ct-card ct-empty fade-up">
              <h2 className="display">Your lesson shows up here</h2>
              <ol>
                <li>Pick what you need: explain, find errors, or a DSA walkthrough.</li>
                <li>Paste your code, or try an example.</li>
                <li>
                  Read the lesson, click a step to see its lines, and press Listen to hear it like a teacher is
                  explaining.
                </li>
              </ol>
              <p>
                Want to practise explaining out loud? Try the <Link href="/interview">Interview Arena</Link> next.
              </p>
            </section>
          )}

          {!busy && session && lesson && (
            <>
              {/* title + actions */}
              <section className="ct-card ct-lesson-head fade-up">
                <div>
                  <h2 className="display">{session.title}</h2>
                  <div className="ct-chips">
                    <span className="ct-chip">{session.language}</span>
                    <span className="ct-chip">{PURPOSE_LABEL[session.purpose]}</span>
                    <span className={`ct-chip ${session.hasBugs ? "bad" : "good"}`}>
                      {session.hasBugs ? (
                        <>
                          <AlertTriangle size={13} /> Bugs found
                        </>
                      ) : (
                        <>
                          <Check size={13} /> Looks correct
                        </>
                      )}
                    </span>
                    <span className="ct-date">{fullDate(session.createdAt)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className={`ct-listen${speaker.which === "lesson" ? " on" : ""}`}
                  onClick={() => (speaker.which === "lesson" ? speaker.stop() : speaker.speak("lesson", spokenText))}
                >
                  {speaker.which === "lesson" ? <Square size={16} /> : <Volume2 size={16} />}
                  {speaker.which === "lesson" ? "Stop" : "Listen to the lesson"}
                </button>
              </section>

              {/* summary */}
              <section className="ct-card fade-up" style={{ ["--d" as string]: ".05s" }}>
                <h3 className="ct-h">In short</h3>
                <p className="ct-summary">{lesson.summary}</p>
              </section>

              {/* the code, with highlighted lines */}
              <section className="ct-card fade-up" style={{ ["--d" as string]: ".1s" }}>
                <div className="ct-code-head">
                  <div className="ct-tabs" role="tablist" aria-label="Code version">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={tab === "original"}
                      className={tab === "original" ? "on" : ""}
                      onClick={() => setTab("original")}
                    >
                      Your code
                    </button>
                    {lesson.fixedCode && (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={tab === "fixed"}
                        className={tab === "fixed" ? "on" : ""}
                        onClick={() => setTab("fixed")}
                      >
                        Fixed code
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    className="ct-link"
                    onClick={() => copy("code", tab === "fixed" && lesson.fixedCode ? lesson.fixedCode : session.code)}
                  >
                    {copied === "code" ? <Check size={14} /> : <Copy size={14} />} {copied === "code" ? "Copied" : "Copy"}
                  </button>
                </div>
                <CodeView
                  code={tab === "fixed" && lesson.fixedCode ? lesson.fixedCode : session.code}
                  active={tab === "original" ? active : null}
                  marks={tab === "original" ? marks : undefined}
                />
              </section>

              {/* issues */}
              {lesson.issues.length > 0 && (
                <section className="ct-card fade-up" style={{ ["--d" as string]: ".12s" }}>
                  <h3 className="ct-h">
                    What is wrong <span className="ct-count">{lesson.issues.length}</span>
                  </h3>
                  <ul className="ct-issues">
                    {lesson.issues.map((it, i) => (
                      <li key={i} className={`ct-issue ${it.severity}${activeKey === `i${i}` ? " on" : ""}`}>
                        <button
                          type="button"
                          className="ct-issue-head"
                          onClick={() => focusLines(`i${i}`, it.line ? [it.line, it.line] : null)}
                          aria-pressed={activeKey === `i${i}`}
                        >
                          <span className="ct-sev">{it.severity}</span>
                          <b>{it.title}</b>
                          {it.line ? <span className="ct-lineref">line {it.line}</span> : null}
                        </button>
                        <p>{it.why}</p>
                        <p className="ct-fix">
                          <Check size={14} aria-hidden="true" /> {it.fix}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* line by line */}
              {lesson.steps.length > 0 && (
                <section className="ct-card fade-up" style={{ ["--d" as string]: ".14s" }}>
                  <h3 className="ct-h">Step by step</h3>
                  <p className="ct-note">Click a step to highlight its lines in the code above.</p>
                  <ol className="ct-steps">
                    {lesson.steps.map((st, i) => (
                      <li key={i}>
                        <button
                          type="button"
                          className={`ct-step${activeKey === `s${i}` ? " on" : ""}`}
                          onClick={() => focusLines(`s${i}`, parseRange(st.lines))}
                          aria-pressed={activeKey === `s${i}`}
                        >
                          <span className="ct-num">{i + 1}</span>
                          <span className="ct-step-body">
                            <b>{st.title}</b>
                            <span>{st.explain}</span>
                          </span>
                          {st.lines ? <span className="ct-lineref">lines {st.lines}</span> : null}
                        </button>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {/* complexity + concepts */}
              {(lesson.complexity || lesson.keyConcepts.length > 0) && (
                <section className="ct-card fade-up" style={{ ["--d" as string]: ".16s" }}>
                  {lesson.complexity && (
                    <>
                      <h3 className="ct-h">
                        <Clock size={16} aria-hidden="true" /> Complexity
                      </h3>
                      <div className="ct-complex">
                        <div>
                          <span>Time</span>
                          <b>{lesson.complexity.time}</b>
                        </div>
                        <div>
                          <span>Space</span>
                          <b>{lesson.complexity.space}</b>
                        </div>
                      </div>
                      {lesson.complexity.note && <p className="ct-note">{lesson.complexity.note}</p>}
                    </>
                  )}
                  {lesson.keyConcepts.length > 0 && (
                    <>
                      <h3 className="ct-h">Key ideas</h3>
                      <dl className="ct-concepts">
                        {lesson.keyConcepts.map((c) => (
                          <div key={c.term}>
                            <dt>{c.term}</dt>
                            <dd>{c.meaning}</dd>
                          </div>
                        ))}
                      </dl>
                    </>
                  )}
                </section>
              )}

              {/* interview */}
              <section className="ct-card ct-interview fade-up" style={{ ["--d" as string]: ".18s" }}>
                <h3 className="ct-h">
                  <MessageCircle size={16} aria-hidden="true" /> How to explain this in an interview
                </h3>
                <p className="ct-say">{lesson.interviewAnswer}</p>
                <div className="ct-actions">
                  <button
                    type="button"
                    className={`ct-ghost${speaker.which === "answer" ? " on" : ""}`}
                    onClick={() =>
                      speaker.which === "answer" ? speaker.stop() : speaker.speak("answer", lesson.interviewAnswer)
                    }
                  >
                    {speaker.which === "answer" ? <Square size={15} /> : <Volume2 size={15} />}
                    {speaker.which === "answer" ? "Stop" : "Hear it"}
                  </button>
                  <button type="button" className="ct-ghost" onClick={() => copy("answer", lesson.interviewAnswer)}>
                    {copied === "answer" ? <Check size={15} /> : <Copy size={15} />}
                    {copied === "answer" ? "Copied" : "Copy"}
                  </button>
                </div>

                {lesson.followUps.length > 0 && (
                  <>
                    <h4 className="ct-sub">
                      <Lightbulb size={15} aria-hidden="true" /> Questions an interviewer may ask next
                    </h4>
                    <ul className="ct-follow">
                      {lesson.followUps.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  );
}