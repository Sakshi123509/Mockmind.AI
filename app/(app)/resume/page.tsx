"use client";
// app/resume/page.tsx — Resume Studio (Phase 1): upload, ATS score, fixes.

import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import Link from "next/link";
import { FileText, Loader2, RefreshCw, UploadCloud } from "lucide-react";

// @ts-expect-error CSS is handled by the Next.js bundler.
import "./resume.css";

/* ───────── types + helpers ───────── */
type AtsFeedback = {
  overallScore: number;
  sections: Record<"impact" | "skills" | "structure" | "clarity" | "roleFit", number>;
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
    analyses: { atsScore: number; feedback: AtsFeedback | null; createdAt: string }[];
  } | null;
};

const SECTION_ORDER = ["impact", "skills", "structure", "clarity", "roleFit"] as const;
const SECTION_LABEL: Record<(typeof SECTION_ORDER)[number], string> = {
  impact: "Impact",
  skills: "Skills",
  structure: "Structure",
  clarity: "Clarity",
  roleFit: "Role fit",
};

const tone = (n: number) => (n >= 80 ? "good" : n >= 60 ? "mid" : "low");
const verdict = (n: number) => (n >= 80 ? "Strong" : n >= 60 ? "Good" : "Needs work");

const errMsg = (e: unknown) => (e as Error)?.message ?? "Something went wrong";

type Msg = { ok: boolean; text: string } | null;

/* ───────── page ───────── */
export default function ResumePage() {
  const [data, setData] = useState<ResumeData | null>(null);
  const [busy, setBusy] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [drag, setDrag] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const autoRan = useRef(false);

  const reload = useCallback(async () => {
    const res = await fetch("/api/resume", { cache: "no-store" });
    if (res.ok) setData(await res.json());
  }, []);

  const analyze = useCallback(async () => {
    setScoring(true);
    setMsg(null);
    try {
      const res = await fetch("/api/resume/analyze", { method: "POST" });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Analysis failed");
      await reload();
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    } finally {
      setScoring(false);
    }
  }, [reload]);

  useEffect(() => {
    void reload();
  }, [reload]);

  // resume exists but was never scored (e.g. uploaded from the profile page)
  useEffect(() => {
    if (data?.resume && data.resume.analyses.length === 0 && !autoRan.current) {
      autoRan.current = true;
      void analyze();
    }
  }, [data, analyze]);

  async function upload(file?: File) {
    if (!file) return;
    if (file.type !== "application/pdf") return setMsg({ ok: false, text: "Please choose a PDF file." });
    if (file.size > 4 * 1024 * 1024) return setMsg({ ok: false, text: "Max size is 4 MB." });

    setBusy(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/resume/upload", { method: "POST", body: fd });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Upload failed");
      await reload();
      await analyze();
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    } finally {
      setBusy(false);
    }
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDrag(false);
    void upload(e.dataTransfer.files?.[0]);
  }

  const header = (
    <div className="rs-top">
      <Link href="/" className="logo display">
        <span className="logo-mark" aria-hidden="true" />
        MockMind
      </Link>
      <nav className="rs-nav" aria-label="Resume Studio">
        <Link href="/profile">Profile</Link>
        <Link href="/dashboard">Dashboard</Link>
      </nav>
    </div>
  );

  if (!data) {
    return (
      <main className="container-x rs-page">
        {header}
        <div className="rs-skel" style={{ height: 90 }} />
        <div className="rs-skel" style={{ height: 220 }} />
        <div className="rs-skel" style={{ height: 320 }} />
      </main>
    );
  }

  const resume = data.resume;
  const analysis = resume?.analyses[0];
  const f = analysis?.feedback ?? null;

  return (
    <main className="container-x rs-page">
      {header}

      <section className="rs-head fade-up">
        <span className="chip">Phase 1 · Resume Studio</span>
        <h1 className="display">Your resume, scored like an ATS would</h1>
        <p>
          Scored for <b>{data.targetRole ?? "a software developer role"}</b>.{" "}
          {!data.targetRole && (
            <>
              <Link href="/profile">Set your target role</Link> for a more accurate score.
            </>
          )}
        </p>
      </section>

      {/* upload */}
      <section className="glass rs-card fade-up" style={{ ["--d" as string]: ".08s" }}>
        {resume && (
          <div className="rs-file">
            <FileText size={18} aria-hidden="true" />
            <div>
              <p className="rs-name">{resume.fileName}</p>
              <p className="rs-help">Uploaded {new Date(resume.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        )}

        <label
          className={`rs-drop${drag ? " drag" : ""}${resume ? " compact" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
        >
          <input type="file" accept="application/pdf" disabled={busy || scoring} onChange={(e) => upload(e.target.files?.[0])} />
          {busy ? <Loader2 size={24} className="rs-spin" /> : <UploadCloud size={24} />}
          <span>
            {resume ? "Drop a new PDF to replace it" : "Drop your resume here, or click to choose a PDF (max 4 MB)"}
          </span>
        </label>

        {msg && <p className={`rs-msg ${msg.ok ? "ok" : "err"}`}>{msg.text}</p>}
        {scoring && (
          <p className="rs-help">
            <Loader2 size={14} className="rs-spin" /> Scoring your resume… this takes a few seconds.
          </p>
        )}
      </section>

      {/* report */}
      {f && analysis && (
        <section className="glass rs-card rs-report fade-up">
          <div className="rs-score">
            <div className={`rs-ring ${tone(f.overallScore)}`} style={{ ["--p" as string]: f.overallScore }} role="img" aria-label={`ATS score ${f.overallScore} out of 100`}>
              <b>{f.overallScore}</b>
            </div>
            <div>
              <h2 className="display">ATS score: {verdict(f.overallScore)}</h2>
              <p className="rs-help">Scored on {new Date(analysis.createdAt).toLocaleString()}</p>
            </div>
            <button className="rs-btn" onClick={analyze} disabled={scoring || busy}>
              <RefreshCw size={16} className={scoring ? "rs-spin" : ""} /> Re-analyze
            </button>
          </div>

          <div className="rs-bars">
            {SECTION_ORDER.map((k) => (
              <div key={k} className="rs-bar">
                <span>{SECTION_LABEL[k]}</span>
                <div className="rs-track">
                  <i className={tone(f.sections[k])} style={{ width: `${f.sections[k]}%` }} />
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
    </main>
  );
}