"use client";
// Resume Studio: upload, ATS report (tabs), rewrite, interview.

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
} from "react";
import Link from "next/link";
import {
  BarChart3,
  Check,
  Copy,
  Download,
  Eye,
  FileText,
  Key,
  LayoutGrid,
  ListChecks,
  Loader2,
  Mic,
  PenLine,
  RefreshCw,
  UploadCloud,
  Wand2,
} from "lucide-react";
import { ROLES } from "@/lib/roles";

// @ts-expect-error CSS is handled by the Next.js bundler.
import "./resume.css";

/* ───────── types + helpers ───────── */
type Priority = "High" | "Medium" | "Low";

type AtsFeedback = {
  overallScore: number;
  role?: string;
  categories: {
    key: string;
    label: string;
    score: number;
    max: number;
    evidence: string;
    deductions: string;
  }[];
  strengths: { title: string; evidence: string }[];
  issues: {
    title: string;
    evidence: string;
    problem: string;
    whyItMatters: string;
    fix: string;
    priority: Priority;
    rewrite?: string;
  }[];
  missingKeywords: string[];
  recruiter: {
    firstImpression: string;
    attracts: string[];
    concerns: string[];
  };
};

type ResumeData = {
  targetRole: string | null;
  resume: {
    id: string;
    fileName: string;
    createdAt: string;
    hasRewrite?: boolean;
    analyses: {
      atsScore: number;
      feedback: AtsFeedback | null;
      createdAt: string;
    }[];
  } | null;
};

type TabKey =
  | "overview"
  | "breakdown"
  | "fixes"
  | "keywords"
  | "recruiter"
  | "rewrite";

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

// the report is only shown when it has the current format; older saved results get re-scored
const isCurrent = (f: AtsFeedback | null | undefined): f is AtsFeedback =>
  !!f && Array.isArray(f.categories) && !!f.recruiter;

type Msg = { ok: boolean; text: string } | null;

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
  const [tab, setTab] = useState<TabKey>("overview");
  const [filter, setFilter] = useState<"All" | Priority>("All");
  const [copied, setCopied] = useState<number | null>(null);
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

  // keep the Download button in sync with what is saved in the database
  useEffect(() => {
    if (data?.resume?.hasRewrite !== undefined)
      setRewritten(!!data.resume.hasRewrite);
  }, [data]);

  // resume exists but was never scored, or was scored in an older format
  useEffect(() => {
    if (
      data?.resume &&
      !isCurrent(data.resume.analyses[0]?.feedback) &&
      !autoRan.current
    ) {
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
        text: "Your resume was rewritten. Download it as a PDF.",
      });
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    } finally {
      setRewriting(false);
    }
  }

  async function copyText(t: string, i: number) {
    try {
      await navigator.clipboard.writeText(t);
      setCopied(i);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* clipboard blocked: ignore */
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
  const f = isCurrent(analysis?.feedback) ? analysis!.feedback : null;
  const hasReport = !!f && !!analysis;
  const disabled = scoring || busy || rewriting;

  const issues = f?.issues ?? [];
  const high = issues.filter((i) => i.priority === "High").length;
  const rewrites = issues.filter((i) => i.rewrite);
  const shown =
    filter === "All" ? issues : issues.filter((i) => i.priority === filter);
  const reportRole = f?.role ?? role;

  const lede = !f
    ? ""
    : high > 0
      ? `${high} critical ${high === 1 ? "fix" : "fixes"} and ${issues.length - high} smaller improvements for ${reportRole}.`
      : `No critical problems found. ${issues.length} smaller improvements for ${reportRole}.`;

  const tabs: {
    key: TabKey;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    { key: "overview", label: "Overview", icon: <LayoutGrid size={16} /> },
    { key: "breakdown", label: "Breakdown", icon: <BarChart3 size={16} /> },
    {
      key: "fixes",
      label: "Fixes",
      icon: <ListChecks size={16} />,
      count: issues.length,
    },
    {
      key: "keywords",
      label: "Keywords",
      icon: <Key size={16} />,
      count: f?.missingKeywords.length,
    },
    { key: "recruiter", label: "Recruiter", icon: <Eye size={16} /> },
    {
      key: "rewrite",
      label: "Rewrite",
      icon: <PenLine size={16} />,
      count: rewrites.length,
    },
  ];

  return (
    <main className={`container-x rs-page${hasReport ? " is-wide" : ""}`}>
      <section className="rs-head fade-up">
        <h1 className="display">
          Know how your resume performs before recruiters do.
        </h1>
        <p>
          Scored for <b>{f?.role ?? (role || "a software developer role")}</b>.{" "}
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
              <Loader2 size={14} className="rs-spin" /> Analysing your resume…
              this can take up to 30 seconds.
            </p>
          )}
          {resume && !hasReport && !scoring && (
            <button
              className="rs-btn rs-btn-block"
              onClick={() => analyze()}
              disabled={disabled}
            >
              <RefreshCw size={16} /> Analyze resume
            </button>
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
            {/* summary header */}
            <div className="rs-hero">
              <div
                className={`rs-ring ${tone(f.overallScore)}`}
                style={{ ["--p" as string]: f.overallScore }}
                role="img"
                aria-label={`Score ${f.overallScore} out of 100`}
              >
                <b>{f.overallScore}</b>
              </div>
              <div className="rs-hero-text">
                <h2 className="display">
                  {verdict(f.overallScore)} <span>· {f.overallScore}/100</span>
                </h2>
                <p className="rs-help">
                  For <span>{reportRole}</span> · Scored{" "}
                  {niceDate(analysis.createdAt)}
                </p>
                <p className="rs-lede">{lede}</p>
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

            {/* stat cards */}
            <div className="rs-stats">
              <button
                className="rs-stat good"
                onClick={() => setTab("overview")}
              >
                <strong>{f.strengths.length}</strong>
                <span>Strengths found</span>
                <small>View details →</small>
              </button>
              <button
                className="rs-stat danger"
                onClick={() => {
                  setFilter("High");
                  setTab("fixes");
                }}
              >
                <strong>{high}</strong>
                <span>Critical fixes</span>
                <small>View details →</small>
              </button>
              <button
                className="rs-stat warn"
                onClick={() => {
                  setFilter("All");
                  setTab("fixes");
                }}
              >
                <strong>{issues.length}</strong>
                <span>All improvements</span>
                <small>View details →</small>
              </button>
              <button
                className="rs-stat info"
                onClick={() => setTab("keywords")}
              >
                <strong>{f.missingKeywords.length}</strong>
                <span>Missing keywords</span>
                <small>View details →</small>
              </button>
            </div>

            {/* tabs */}
            <div
              className="rs-tabs"
              role="tablist"
              aria-label="Report sections"
            >
              {tabs.map((t) => (
                <button
                  key={t.key}
                  role="tab"
                  aria-selected={tab === t.key}
                  className={`rs-tab${tab === t.key ? " on" : ""}`}
                  onClick={() => setTab(t.key)}
                >
                  {t.icon}
                  <span>{t.label}</span>
                  {!!t.count && <em>{t.count}</em>}
                </button>
              ))}
            </div>

            <div className="rs-panel" role="tabpanel">
              {/* OVERVIEW */}
              {tab === "overview" && (
                <div className="rs-cols">
                  <div>
                    <h3 className="display">Fix these first</h3>
                    {issues.length === 0 ? (
                      <p className="rs-help">Nothing to fix. Nice work.</p>
                    ) : (
                      <ol className="rs-top3">
                        {issues.slice(0, 3).map((it, i) => (
                          <li key={i}>
                            <span
                              className={`rs-pri ${it.priority.toLowerCase()}`}
                            >
                              {it.priority}
                            </span>
                            <div>
                              <b>{it.title}</b>
                              <p>{it.fix}</p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    )}
                    {issues.length > 3 && (
                      <button
                        className="rs-link"
                        onClick={() => {
                          setFilter("All");
                          setTab("fixes");
                        }}
                      >
                        See all {issues.length} fixes →
                      </button>
                    )}
                  </div>
                  <div>
                    <h3 className="display">What is working</h3>
                    <ul className="rs-list good">
                      {f.strengths.map((st, i) => (
                        <li key={i}>
                          <b>{st.title}</b>
                          {st.evidence && (
                            <span className="rs-quote">{st.evidence}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* BREAKDOWN */}
              {tab === "breakdown" && (
                <div className="rs-bars">
                  {f.categories.map((c) => {
                    const pct = Math.round((c.score / c.max) * 100);
                    return (
                      <details key={c.key} className="rs-cat">
                        <summary>
                          <span>{c.label}</span>
                          <div className="rs-track">
                            <i
                              className={tone(pct)}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <b>
                            {c.score}/{c.max}
                          </b>
                        </summary>
                        <div className="rs-cat-body">
                          {c.evidence && (
                            <p>
                              <span className="rs-k">Evidence</span>{" "}
                              {c.evidence}
                            </p>
                          )}
                          {c.deductions && (
                            <p>
                              <span className="rs-k">Why points were lost</span>{" "}
                              {c.deductions}
                            </p>
                          )}
                        </div>
                      </details>
                    );
                  })}
                  <p className="rs-help">
                    Click a row to see the evidence behind the score.
                  </p>
                </div>
              )}

              {/* FIXES */}
              {tab === "fixes" && (
                <div>
                  <div className="rs-chipbar">
                    {(["All", "High", "Medium", "Low"] as const).map((k) => (
                      <button
                        key={k}
                        className={`rs-fchip${filter === k ? " on" : ""}`}
                        onClick={() => setFilter(k)}
                      >
                        {k}
                        <em>
                          {k === "All"
                            ? issues.length
                            : issues.filter((i) => i.priority === k).length}
                        </em>
                      </button>
                    ))}
                  </div>
                  {shown.length === 0 ? (
                    <p className="rs-help">No fixes in this group.</p>
                  ) : (
                    <div className="rs-issues">
                      {shown.map((it, i) => (
                        <details
                          key={i}
                          className={`rs-issue ${it.priority.toLowerCase()}`}
                        >
                          <summary>
                            <span
                              className={`rs-pri ${it.priority.toLowerCase()}`}
                            >
                              {it.priority}
                            </span>
                            <div>
                              <b>{it.title}</b>
                              <p>{it.fix}</p>
                            </div>
                          </summary>
                          <div className="rs-issue-body">
                            {it.evidence && (
                              <div>
                                <span className="rs-k">From your resume</span>
                                <blockquote className="rs-quote">
                                  {it.evidence}
                                </blockquote>
                              </div>
                            )}
                            {it.problem && (
                              <p>
                                <span className="rs-k">What is wrong</span>{" "}
                                {it.problem}
                              </p>
                            )}
                            {it.whyItMatters && (
                              <p>
                                <span className="rs-k">Why it matters</span>{" "}
                                {it.whyItMatters}
                              </p>
                            )}
                            {it.rewrite && (
                              <div className="rs-rewrite">
                                <span className="rs-k">Suggested rewrite</span>
                                <p>{it.rewrite}</p>
                              </div>
                            )}
                          </div>
                        </details>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* KEYWORDS */}
              {tab === "keywords" && (
                <div>
                  <h3 className="display">
                    Keywords for {reportRole} not found in your resume
                  </h3>
                  {f.missingKeywords.length === 0 ? (
                    <p className="rs-help">
                      No important keywords look missing.
                    </p>
                  ) : (
                    <div className="rs-chips">
                      {f.missingKeywords.map((k) => (
                        <span key={k} className="rs-chip">
                          {k}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="rs-help">
                    Add a keyword only if you have really used it. Listing
                    skills you cannot explain in an interview hurts more than it
                    helps.
                  </p>
                </div>
              )}

              {/* RECRUITER */}
              {tab === "recruiter" && (
                <div className="rs-recruiter">
                  {f.recruiter.firstImpression && (
                    <blockquote className="rs-impression">
                      {f.recruiter.firstImpression}
                    </blockquote>
                  )}
                  <div className="rs-cols">
                    <div>
                      <h3 className="display">What would attract them</h3>
                      <ul className="rs-list good">
                        {f.recruiter.attracts.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="display">What might concern them</h3>
                      <ul className="rs-list warn">
                        {f.recruiter.concerns.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* REWRITE */}
              {tab === "rewrite" && (
                <div>
                  <h3 className="display">Suggested rewrites</h3>
                  {rewrites.length === 0 ? (
                    <p className="rs-help">
                      No line-level rewrites were suggested for this resume.
                    </p>
                  ) : (
                    <div className="rs-issues">
                      {rewrites.map((it, i) => (
                        <div key={i} className="rs-rw">
                          <b>{it.title}</b>
                          {it.evidence && (
                            <div>
                              <span className="rs-k">Before</span>
                              <blockquote className="rs-quote">
                                {it.evidence}
                              </blockquote>
                            </div>
                          )}
                          <div className="rs-rewrite">
                            <span className="rs-k">After</span>
                            <p>{it.rewrite}</p>
                            <button
                              className="rs-copy"
                              onClick={() => copyText(it.rewrite!, i)}
                            >
                              {copied === i ? (
                                <Check size={14} />
                              ) : (
                                <Copy size={14} />
                              )}
                              {copied === i ? "Copied" : "Copy"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="rs-help">
                    Replace every [x] with a real number from your own work
                    before you use a rewrite. Nothing here is added as a fact.
                  </p>
                </div>
              )}
            </div>

            <p className="rs-foot">
              This is an estimated evaluation, not a score generated by any
              company&apos;s ATS software.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
