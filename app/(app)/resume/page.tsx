"use client";
// app/(app)/resume/page.tsx — Resume Studio: upload, ATS score, rewrite, interview.

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  Download,
  FileText,
  Loader2,
  Mic,
  RefreshCw,
  UploadCloud,
  Wand2,
} from "lucide-react";
import { ROLES } from "@/lib/roles";

// @ts-expect-error CSS is handled by the Next.js bundler.
import "./resume.css";

/* ───────── types + helpers ───────── */
type AtsFeedback = {
  overallScore: number;
  role?: string;
  sections: Record<
    "impact" | "skills" | "structure" | "clarity" | "roleFit",
    number
  >;
  strengths: string[];
  weaknesses: string[];
  missingKeywords: string[];
  suggestions: string[];
};

type ResumeData = {
  targetRole: string | null;
  resume: {
    id: string;
    fileName: string;
    createdAt: string;
    analyses: {
      atsScore: number;
      feedback: AtsFeedback | null;
      createdAt: string;
    }[];
  } | null;
};

const SECTION_ORDER = [
  "impact",
  "skills",
  "structure",
  "clarity",
  "roleFit",
] as const;
const SECTION_LABEL: Record<(typeof SECTION_ORDER)[number], string> = {
  impact: "Impact",
  skills: "Skills",
  structure: "Structure",
  clarity: "Clarity",
  roleFit: "Role fit",
};

const tone = (n: number) => (n >= 80 ? "good" : n >= 60 ? "mid" : "low");
const verdict = (n: number) =>
  n >= 80 ? "Strong" : n >= 60 ? "Good" : "Needs work";
const errMsg = (e: unknown) => (e as Error)?.message ?? "Something went wrong";
const niceDate = (d: string) =>
  new Date(d).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

type Msg = { ok: boolean; text: ReactNode } | null;

/* ───────── page ───────── */
export default function ResumePage() {
  const [data, setData] = useState<ResumeData | null>(null);
  const [busy, setBusy] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [rewriting, setRewriting] = useState(false);
  const [rewritten, setRewritten] = useState(false);
  const [drag, setDrag] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const [role, setRole] = useState("");
  const autoRan = useRef(false);

  const reload = useCallback(async () => {
    const res = await fetch("/api/resume", { cache: "no-store" });
    if (res.ok) setData(await res.json());
  }, []);

  const analyze = useCallback(
    async (r?: string) => {
      setScoring(true);
      setMsg(null);
      try {
        const res = await fetch("/api/resume/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: r ?? role }),
        });
        if (!res.ok)
          throw new Error(
            (await res.json().catch(() => ({}))).error ?? "Analysis failed",
          );
        await reload();
      } catch (e) {
        setMsg({ ok: false, text: errMsg(e) });
      } finally {
        setScoring(false);
      }
    },
    [reload, role],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  // default the dropdown to the saved target role
  useEffect(() => {
    if (data && !role) setRole(data.targetRole ?? ROLES[0]);
  }, [data, role]);

  // resume exists but was never scored (e.g. uploaded from the profile page)
  useEffect(() => {
    if (data?.resume && data.resume.analyses.length === 0 && !autoRan.current) {
      autoRan.current = true;
      void analyze(data.targetRole ?? ROLES[0]);
    }
  }, [data, analyze]);

  async function upload(file?: File) {
    if (!file) return;
    if (file.type !== "application/pdf")
      return setMsg({ ok: false, text: "Please choose a PDF file." });
    if (file.size > 4 * 1024 * 1024)
      return setMsg({ ok: false, text: "Max size is 4 MB." });

    setBusy(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/resume/upload", {
        method: "POST",
        body: fd,
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Upload failed");
      setRewritten(false); // an old rewrite no longer matches this resume
      await reload();
      await analyze();
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    } finally {
      setBusy(false);
    }
  }

  async function rewrite() {
    setRewriting(true);
    setMsg(null);
    try {
      const res = await fetch("/api/resume/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Rewrite failed");
      setRewritten(true);
      setMsg({
        ok: true,
        text: (
          <>
            Your resume was written.
            <br />
            Download it as a PDF.
          </>
        ),
      });
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    } finally {
      setRewriting(false);
    }
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDrag(false);
    void upload(e.dataTransfer.files?.[0]);
  }

  if (!data) {
    return (
      <main className="container-x rs-page">
        <div className="rs-skel" style={{ height: 90 }} />
        <div className="rs-skel" style={{ height: 220 }} />
        <div className="rs-skel" style={{ height: 320 }} />
      </main>
    );
  }

  const resume = data.resume;
  const analysis = resume?.analyses[0];
  const f = analysis?.feedback ?? null;
  const hasReport = !!f && !!analysis;

  const disabled = scoring || busy || rewriting;

  return (
    <main className={`container-x rs-page${hasReport ? " is-wide" : ""}`}>
      <section className="rs-head fade-up">
        <h1 className="display">
          Know how your resume performs before recruiters do.
        </h1>
        <p>
          Scored for <b>{f?.role ?? role ?? "a software developer role"}</b>.{" "}
          {!data.targetRole && (
            <>
              <Link href="/profile">Set your target role</Link> for a more
              accurate score.
            </>
          )}
        </p>
      </section>

      <div className={hasReport ? "rs-workspace" : "rs-single"}>
        {/* left: upload + role + actions */}
        <aside className="glass rs-card rs-side fade-up">
          {resume && (
            <div className="rs-file">
              <FileText size={18} aria-hidden="true" />
              <div>
                <p className="rs-name">{resume.fileName}</p>
                <p className="rs-help">Uploaded {niceDate(resume.createdAt)}</p>
              </div>
            </div>
          )}

          <div className="rs-field">
            <label htmlFor="rs-role">Score this resume for</label>
            <select
              id="rs-role"
              className="rs-select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              disabled={disabled}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <label
            className={`rs-drop compact${drag ? " drag" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
          >
            <input
              type="file"
              accept="application/pdf"
              disabled={disabled}
              onChange={(e) => upload(e.target.files?.[0])}
            />
            {busy ? (
              <Loader2 size={22} className="rs-spin" />
            ) : (
              <UploadCloud size={22} />
            )}
            <span>
              {resume
                ? "Drop a new PDF to replace it"
                : "Drop your resume here, or click to choose a PDF (max 4 MB)"}
            </span>
          </label>

          {msg && (
            <p className={`rs-msg ${msg.ok ? "ok" : "err"}`}>{msg.text}</p>
          )}
          {scoring && (
            <p className="rs-help">
              <Loader2 size={14} className="rs-spin" /> Scoring your resume…
              this takes a few seconds.
            </p>
          )}

          {hasReport && (
            <div className="rs-actions">
              <button
                className="rs-btn rs-btn-block"
                onClick={rewrite}
                disabled={disabled}
              >
                {rewriting ? (
                  <Loader2 size={16} className="rs-spin" />
                ) : (
                  <Wand2 size={16} />
                )}
                {rewriting ? "Rewriting…" : "Rewrite whole resume"}
              </button>

              <a
                className="rs-btn-secondary rs-btn-block"
                href="/api/resume/export"
                download
                aria-disabled={!rewritten}
                onClick={(e) => {
                  if (!rewritten) e.preventDefault();
                }}
              >
                <Download size={16} /> Download PDF
              </a>
              {!rewritten && (
                <p className="rs-help">
                  Rewrite your resume first to enable the download.
                </p>
              )}

              <Link
                className="rs-btn-secondary rs-btn-block"
                href={`/interview?mode=resume&role=${encodeURIComponent(role)}`}
              >
                <Mic size={16} /> Start resume-based interview
              </Link>
            </div>
          )}
        </aside>

        {/* right: the report */}
        {hasReport && f && analysis && (
          <section className="glass rs-card rs-report fade-up">
            <div className="rs-score">
              <div
                className={`rs-ring ${tone(f.overallScore)}`}
                style={{ ["--p" as string]: f.overallScore }}
                role="img"
                aria-label={`ATS score ${f.overallScore} out of 100`}
              >
                <b>{f.overallScore}</b>
              </div>
              <div>
                <h2 className="display">
                  ATS score: {verdict(f.overallScore)}
                </h2>
                <p className="rs-help">
                  {f.role ? `For ${f.role} · ` : ""}Scored{" "}
                  {niceDate(analysis.createdAt)}
                </p>
              </div>
              <button
                className="rs-btn"
                onClick={() => analyze()}
                disabled={disabled}
              >
                <RefreshCw size={16} className={scoring ? "rs-spin" : ""} />{" "}
                Analyze again
              </button>
            </div>

            <div className="rs-bars">
              {SECTION_ORDER.map((k) => (
                <div key={k} className="rs-bar">
                  <span>{SECTION_LABEL[k]}</span>
                  <div className="rs-track">
                    <i
                      className={tone(f.sections[k])}
                      style={{ width: `${f.sections[k]}%` }}
                    />
                  </div>
                  <b>{f.sections[k]}</b>
                </div>
              ))}
            </div>

            <div className="rs-cols">
              <div>
                <h3 className="display">Strengths</h3>
                <ul className="rs-list good">
                  {f.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="display">To improve</h3>
                <ul className="rs-list warn">
                  {f.weaknesses.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            {f.suggestions?.length > 0 && (
              <div>
                <h3 className="display">What to fix first</h3>
                <ol className="rs-steps">
                  {f.suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
            )}

            {f.missingKeywords.length > 0 && (
              <div>
                <h3 className="display">Missing keywords</h3>
                <div className="rs-chips">
                  {f.missingKeywords.map((k) => (
                    <span key={k} className="rs-chip">
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
