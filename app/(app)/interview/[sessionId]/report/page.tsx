"use client";
// app/(app)/interview/[sessionId]/report/page.tsx
// The scored report: a grid of cards with a score gauge, charts, strengths, and a full review of every question.

import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ChevronDown, Lightbulb, Minus, Printer, TrendingDown, TrendingUp } from "lucide-react";

// @ts-expect-error CSS is handled by the Next.js bundler; no TypeScript declarations are needed.
import "./report.css";

/* ───────── types ───────── */
type Rubric = { technical?: number; approach?: number; clarity?: number; relevance?: number };

type Question = {
  id: string;
  order: number;
  phase: string | null;
  topic: string | null;
  question: string;
  answer: string | null;
  score: number | null;
  feedback: string | null;
  missedPoints: string[];
  mustMention: string[];
  expectedAnswer: string | null;
  rubric: Rubric | null;
};

type Domain = {
  answered?: number;
  topics?: Record<string, number>;
  phases?: Record<string, number>;
  rubric?: Rubric;
} | null;

type ReportResponse = {
  session: {
    id: string;
    mode: string;
    role: string | null;
    difficulty: string | null;
    status: string;
    totalQuestions: number;
    startedAt: string;
    endedAt: string | null;
    overallScore: number | null;
    summary: string | null;
    strengths: string[];
    improvements: string[];
    domainScores: Domain;
  };
  answered: number;
  questions: Question[];
};

type HistoryItem = {
  id: string;
  mode: string;
  status: string;
  overallScore: number | null;
  startedAt: string;
};

/* ───────── helpers ───────── */
const MODE_LABEL: Record<string, string> = {
  RESUME: "Resume interview",
  ROLE: "Role interview",
  DSA: "DSA interview",
  HR: "HR interview",
};
const RUBRIC_LABEL: Record<string, string> = {
  technical: "Technical",
  approach: "Approach",
  clarity: "Clarity",
  relevance: "Relevance",
};

type Tone = "good" | "ok" | "low";
const tone10 = (v: number): Tone => (v >= 7 ? "good" : v >= 4 ? "ok" : "low");
const tone100 = (v: number): Tone => (v >= 80 ? "good" : v >= 60 ? "ok" : "low");
const verdict = (v: number) => (v >= 80 ? "Interview-ready for this round" : v >= 60 ? "Getting there" : "More practice needed");
const shortDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });

/* ───────── charts (plain SVG, no library) ───────── */

// score of every question, with the average as a dashed line
function QuestionChart({ qs }: { qs: Question[] }) {
  const W = 560, H = 230, L = 30, R = 10, T = 20, B = 30;
  const ch = H - T - B;
  const slot = (W - L - R) / Math.max(1, qs.length);
  const bw = Math.min(46, slot * 0.58);
  const y = (v: number) => T + ch - (v / 10) * ch;
  const scored = qs.filter((q) => q.score !== null);
  const avg = scored.length ? scored.reduce((s, q) => s + (q.score as number), 0) / scored.length : null;

  return (
    <svg className="rp-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Score for each question, out of 10">
      {[0, 5, 10].map((g) => (
        <g key={g}>
          <line className="rp-grid" x1={L} x2={W - R} y1={y(g)} y2={y(g)} />
          <text className="rp-axis" x={L - 8} y={y(g)} textAnchor="end" dominantBaseline="central">
            {g}
          </text>
        </g>
      ))}
      {qs.map((q, i) => {
        const x = L + slot * i + (slot - bw) / 2;
        const s = q.score;
        return (
          <g key={q.id}>
            {s === null ? (
              <rect className="rp-bar empty" x={x} y={y(0.4)} width={bw} height={T + ch - y(0.4)} rx={5} />
            ) : (
              <>
                <rect
                  className={`rp-bar ${tone10(s)}`}
                  x={x}
                  y={y(Math.max(s, 0.25))}
                  width={bw}
                  height={T + ch - y(Math.max(s, 0.25))}
                  rx={5}
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <title>{`Question ${q.order}: ${s}/10`}</title>
                </rect>
                <text className="rp-val" x={x + bw / 2} y={y(Math.max(s, 0.25)) - 6} textAnchor="middle">
                  {s}
                </text>
              </>
            )}
            <text className="rp-axis" x={x + bw / 2} y={H - 10} textAnchor="middle">
              Q{q.order}
            </text>
          </g>
        );
      })}
      {avg !== null && (
        <g>
          <line className="rp-avg" x1={L} x2={W - R} y1={y(avg)} y2={y(avg)} />
          <text className="rp-avg-text" x={W - R} y={y(avg) - 6} textAnchor="end">
            average {avg.toFixed(1)}
          </text>
        </g>
      )}
    </svg>
  );
}

// four skills on four axes (wider box so the side labels are not cut off)
function Radar({ values }: { values: { label: string; value: number }[] }) {
  const cx = 150, cy = 120, r = 72;
  const n = values.length;
  const pt = (i: number, f: number): [number, number] => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + Math.cos(a) * r * f, cy + Math.sin(a) * r * f];
  };
  const ring = (f: number) => values.map((_, i) => pt(i, f).join(",")).join(" ");
  const shape = values.map((v, i) => pt(i, Math.max(0.05, Math.min(1, v.value / 10))).join(",")).join(" ");

  return (
    <svg className="rp-svg" viewBox="0 0 300 240" role="img" aria-label="Skill scores out of 10">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} className="rp-ring" points={ring(f)} />
      ))}
      {values.map((_, i) => {
        const [x, y] = pt(i, 1);
        return <line key={i} className="rp-spoke" x1={cx} y1={cy} x2={x} y2={y} />;
      })}
      <polygon className="rp-shape" points={shape} />
      {values.map((v, i) => {
        const [px, py] = pt(i, Math.max(0.05, Math.min(1, v.value / 10)));
        const [lx, ly] = pt(i, 1.28);
        const anchor = Math.abs(lx - cx) < 4 ? "middle" : lx > cx ? "start" : "end";
        return (
          <g key={v.label}>
            <circle className="rp-pt" cx={px} cy={py} r={4} />
            <text className="rp-axis strong" x={lx} y={ly - 3} textAnchor={anchor} dominantBaseline="central">
              {v.label}
            </text>
            <text className="rp-axis" x={lx} y={ly + 11} textAnchor={anchor} dominantBaseline="central">
              {v.value}/10
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// score of each finished interview over time
function Trend({ pts }: { pts: { id: string; score: number; label: string; current: boolean }[] }) {
  const W = 560, H = 230, L = 34, R = 18, T = 20, B = 34;
  const cw = W - L - R;
  const ch = H - T - B;
  const x = (i: number) => (pts.length === 1 ? L + cw / 2 : L + (i * cw) / (pts.length - 1));
  const y = (v: number) => T + ch - (v / 100) * ch;
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.score)}`).join(" ");
  const area = `${line} L${x(pts.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
  const every = pts.length > 8 ? 2 : 1;

  return (
    <svg className="rp-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Your interview scores over time, out of 100">
      <defs>
        <linearGradient id="rp-area-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 60, 80, 100].map((g) => (
        <g key={g}>
          <line className={`rp-grid${g === 60 || g === 80 ? " zone" : ""}`} x1={L} x2={W - R} y1={y(g)} y2={y(g)} />
          <text className="rp-axis" x={L - 8} y={y(g)} textAnchor="end" dominantBaseline="central">
            {g}
          </text>
        </g>
      ))}
      {pts.length > 1 && <path className="rp-area" d={area} fill="url(#rp-area-fill)" />}
      {pts.length > 1 && <path className="rp-line" d={line} pathLength={1} />}
      {pts.map((p, i) => (
        <g key={p.id}>
          <circle className={`rp-dot${p.current ? " now" : ""}`} cx={x(i)} cy={y(p.score)} r={p.current ? 7 : 4.5}>
            <title>{`${p.label}: ${p.score}/100`}</title>
          </circle>
          {(p.current || i % every === 0) && (
            <text className={`rp-val${p.current ? " now" : ""}`} x={x(i)} y={y(p.score) - 12} textAnchor="middle">
              {p.score}
            </text>
          )}
          {i % every === 0 && (
            <text className="rp-axis" x={x(i)} y={H - 10} textAnchor="middle">
              {p.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

function Bars({ items }: { items: [string, number][] }) {
  return (
    <div className="rp-bars">
      {items.map(([label, v]) => (
        <div key={label} className="rp-barrow">
          <span title={label}>{label}</span>
          <div className="rp-track">
            <span className={tone10(v)} style={{ width: `${Math.max(2, Math.min(100, v * 10))}%` }} />
          </div>
          <b>{v}</b>
        </div>
      ))}
    </div>
  );
}

/* ───────── page ───────── */
export default function InterviewReportPage() {
  const { sessionId } = useParams<{ sessionId: string }>();

  const [report, setReport] = useState<ReportResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/interview/${sessionId}`, { cache: "no-store" });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(j.error ?? "Could not load this report.");
        if (cancelled) return;
        setReport(j as ReportResponse);

        // the progress graph is a bonus: if this call fails, the rest of the report still works
        fetch("/api/interview", { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .then((h) => !cancelled && h?.sessions && setHistory(h.sessions as HistoryItem[]))
          .catch(() => undefined);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  // "Save as PDF": open every question first, otherwise the printed report would hide the answers
  useEffect(() => {
    if (!report) return;
    const openAll = () => flushSync(() => setOpenIds(new Set(report.questions.map((q) => q.id))));
    window.addEventListener("beforeprint", openAll);
    return () => window.removeEventListener("beforeprint", openAll);
  }, [report]);

  /* ----- everything below is derived from the saved data ----- */
  const derived = useMemo(() => {
    if (!report) return null;
    const { session, questions } = report;
    const domain = session.domainScores;
    const score = session.overallScore ?? 0;

    const scored = questions.filter((q) => q.score !== null);
    const avg = scored.length ? scored.reduce((s, q) => s + (q.score as number), 0) / scored.length : 0;
    const bestQ = scored.length ? scored.reduce((a, b) => ((b.score as number) > (a.score as number) ? b : a)) : null;
    const worstQ = scored.length ? scored.reduce((a, b) => ((b.score as number) < (a.score as number) ? b : a)) : null;

    const topics = Object.entries(domain?.topics ?? {}).sort((a, b) => b[1] - a[1]);
    const phases = Object.entries(domain?.phases ?? {});
    const radar = (Object.keys(RUBRIC_LABEL) as (keyof Rubric)[])
      .filter((k) => typeof domain?.rubric?.[k] === "number")
      .map((k) => ({ label: RUBRIC_LABEL[k], value: domain?.rubric?.[k] as number }));

    // one-line takeaway
    const best = topics[0];
    const worst = topics.length > 1 ? topics[topics.length - 1] : null;
    let oneLine = session.strengths[0] ?? "";
    if (best) {
      oneLine =
        best[1] >= 7
          ? `You are strong in ${best[0]} (${best[1]}/10).`
          : best[1] >= 5
            ? `Your best topic was ${best[0]} (${best[1]}/10).`
            : `Your best topic was ${best[0]} (${best[1]}/10), so there is room to grow everywhere.`;
      if (worst && worst[0] !== best[0] && worst[1] < 7) oneLine += ` Work next on ${worst[0]} (${worst[1]}/10).`;
    }

    // progress across finished interviews: the same interview type if there are at least two, otherwise all
    const finished = history
      .filter((h) => h.status === "COMPLETED" && h.overallScore !== null)
      .sort((a, b) => +new Date(a.startedAt) - +new Date(b.startedAt));
    const sameMode = finished.filter((h) => h.mode === session.mode);
    const series = sameMode.length >= 2 ? sameMode : finished;
    const sameKind = sameMode.length >= 2;
    const points = series.map((h) => ({
      id: h.id,
      score: h.overallScore as number,
      label: shortDate(h.startedAt),
      current: h.id === session.id,
    }));
    const at = points.findIndex((p) => p.current);
    const delta = at > 0 ? points[at].score - points[at - 1].score : null;

    return { session, questions, domain, score, avg, bestQ, worstQ, topics, phases, radar, oneLine, worst, points, sameKind, delta };
  }, [report, history]);

  // tap a tile in the scoreboard: open that question and scroll to it
  const jumpTo = (id: string) => {
    setOpenIds((prev) => new Set(prev).add(id));
    requestAnimationFrame(() => document.getElementById(`rq-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  /* ----- screens ----- */
  if (loading) {
    return (
      <main className="container-x rp-page">
        <div className="rp-skel" style={{ height: 70 }} />
        <div className="rp-skel" style={{ height: 260 }} />
        <div className="rp-grid2">
          <div className="rp-skel" style={{ height: 300 }} />
          <div className="rp-skel" style={{ height: 300 }} />
        </div>
      </main>
    );
  }

  if (error || !derived || !report) {
    return (
      <main className="container-x rp-page">
        <div className="rp-empty">
          <h1 className="display">We could not open this report</h1>
          <p>{error ?? "Report not found."}</p>
          <Link href="/interview" className="rp-btn primary">
            Back to interviews
          </Link>
        </div>
      </main>
    );
  }

  const { session, questions, domain, score, avg, bestQ, worstQ, topics, phases, radar, oneLine, worst, points, sameKind, delta } = derived;

  // an interview that is still running has no report yet
  if (session.status === "IN_PROGRESS") {
    return (
      <main className="container-x rp-page">
        <div className="rp-empty">
          <h1 className="display">This interview is not finished yet</h1>
          <p>
            You have answered {report.answered} of {session.totalQuestions} questions. Finish it to get your report.
          </p>
          <Link href={`/interview/${session.id}`} className="rp-btn primary">
            Continue the interview <ArrowRight size={16} />
          </Link>
        </div>
      </main>
    );
  }

  const answered = domain?.answered ?? report.answered;
  const t = tone100(score);
  const date = new Date(session.endedAt ?? session.startedAt).toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="container-x rp-page">
      {/* ───────── header ───────── */}
      <header className="rp-head">
        <div>
          <p className="rp-eyebrow">Interview report</p>
          <h1 className="display">
            {MODE_LABEL[session.mode] ?? session.mode}
            {session.role ? `: ${session.role}` : ""}
          </h1>
          <p className="rp-sub">
            {date}
            {session.difficulty ? ` · ${session.difficulty.toLowerCase()} difficulty` : ""}
          </p>
        </div>
        <div className="rp-actions">
          <button type="button" className="rp-btn" onClick={() => window.print()}>
            <Printer size={16} /> Save as PDF
          </button>
          <Link href="/interview" className="rp-btn primary">
            New interview <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      {/* ───────── score + one-line takeaway ───────── */}
      <section className="rp-hero" data-tone={t}>
        <div className="rp-score">
          <p className="rp-label">Overall score</p>
          <div className="rp-big">
            <b>{score}</b>
            <span>/ 100</span>
          </div>
          <div className="rp-gauge" role="img" aria-label={`Score ${score} out of 100`}>
            <div className="rp-zones">
              <span className="low" />
              <span className="ok" />
              <span className="good" />
            </div>
            <div className="rp-fill" style={{ width: `${score}%` }} />
            <i className="rp-marker" style={{ left: `${score}%` }} />
            <div className="rp-scale">
              <span style={{ left: "0%" }}>0</span>
              <span style={{ left: "60%" }}>60</span>
              <span style={{ left: "80%" }}>80</span>
              <span style={{ left: "100%" }}>100</span>
            </div>
          </div>
          <p className="rp-verdict">{verdict(score)}</p>
          {delta !== null && (
            <p className={`rp-delta ${delta > 0 ? "up" : delta < 0 ? "down" : "same"}`}>
              {delta > 0 ? <TrendingUp size={16} /> : delta < 0 ? <TrendingDown size={16} /> : <Minus size={16} />}
              {delta === 0 ? "Same as your last interview" : `${delta > 0 ? "+" : ""}${delta} compared with your last interview`}
            </p>
          )}
        </div>

        <div className="rp-take">
          {oneLine && (
            <p className="rp-oneline">
              <Lightbulb size={18} /> {oneLine}
            </p>
          )}
          {session.summary && <p className="rp-summary">{session.summary}</p>}
          <div className="rp-stats">
            <div>
              <b>
                {answered}/{session.totalQuestions}
              </b>
              <span>answered</span>
            </div>
            <div>
              <b>{avg.toFixed(1)}</b>
              <span>average per answer</span>
            </div>
            <div>
              <b>{bestQ ? `Q${bestQ.order}` : "-"}</b>
              <span>best answer{bestQ ? ` (${bestQ.score}/10)` : ""}</span>
            </div>
            <div>
              <b>{worstQ ? `Q${worstQ.order}` : "-"}</b>
              <span>to revisit{worstQ ? ` (${worstQ.score}/10)` : ""}</span>
            </div>
          </div>

          <div className="rp-tiles-wrap">
            <span className="rp-tiles-label">Tap a question to review it</span>
            <div className="rp-tiles">
              {questions.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  className={`rp-tile ${q.score === null ? "none" : tone10(q.score)}`}
                  onClick={() => jumpTo(q.id)}
                  title={q.score === null ? `Question ${q.order}: skipped` : `Question ${q.order}: ${q.score}/10`}
                >
                  <span>Q{q.order}</span>
                  <b>{q.score ?? "-"}</b>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────── charts ───────── */}
      <div className="rp-grid2">
        <section className="rp-card">
          <h2 className="display">Score by question</h2>
          <p className="rp-note">Each bar is one answer, out of 10. The dashed line is your average.</p>
          <div className="rp-chart">
            <QuestionChart qs={questions} />
          </div>
        </section>

        <section className="rp-card">
          <h2 className="display">Your skills</h2>
          <p className="rp-note">How the answers scored on four skills, out of 10.</p>
          {radar.length >= 3 ? <Radar values={radar} /> : <p className="rp-muted">Not enough data for this chart.</p>}
        </section>

       

        <section className="rp-card topics">
          <h2 className="display">Topics</h2>
          <p className="rp-note">Average score per topic, strongest first.</p>
          {topics.length ? <Bars items={topics} /> : <p className="rp-muted">No topic scores available.</p>}
          {phases.length > 0 && (
            <>
              <h3 className="rp-h3 display">Interview phases</h3>
              <Bars items={phases} />
            </>
          )}
        </section>
      </div>

      {/* ───────── strengths and improvements ───────── */}
      <div className="rp-grid2">
        <section className="rp-card good">
          <h2 className="display">What went well</h2>
          {session.strengths.length ? (
            <ul className="rp-points">
              {session.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          ) : (
            <p className="rp-muted">No strengths recorded.</p>
          )}
        </section>
        <section className="rp-card warn">
          <h2 className="display">What to improve</h2>
          {session.improvements.length ? (
            <ul className="rp-points">
              {session.improvements.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          ) : (
            <p className="rp-muted">No improvement notes recorded.</p>
          )}
        </section>
      </div>

      {/* ───────── question by question ───────── */}
      <section className="rp-review">
        <div className="rp-review-head">
          <h2 className="display">Question by question</h2>
          <div>
            <button type="button" className="rp-link" onClick={() => setOpenIds(new Set(questions.map((q) => q.id)))}>
              Expand all
            </button>
            <button type="button" className="rp-link" onClick={() => setOpenIds(new Set())}>
              Collapse all
            </button>
          </div>
        </div>

        {questions.map((q) => {
          const rubric = q.rubric
            ? (Object.keys(RUBRIC_LABEL) as (keyof Rubric)[])
                .filter((k) => typeof q.rubric?.[k] === "number")
                .map((k) => [RUBRIC_LABEL[k], q.rubric?.[k] as number] as [string, number])
            : [];
          const answeredQ = q.answer !== null;
          return (
            <details
              key={q.id}
              id={`rq-${q.id}`}
              className="rp-q"
              open={openIds.has(q.id)}
              onToggle={(e) => {
                const isOpen = e.currentTarget.open;
                setOpenIds((prev) => {
                  if (prev.has(q.id) === isOpen) return prev;
                  const next = new Set(prev);
                  if (isOpen) next.add(q.id);
                  else next.delete(q.id);
                  return next;
                });
              }}
            >
              <summary>
                <span className="rp-qnum">Q{q.order}</span>
                <span className="rp-qtext">
                  {q.question}
                  {q.topic && <small>{q.topic}</small>}
                </span>
                {q.score !== null ? (
                  <span className={`rp-pill ${tone10(q.score)}`}>{q.score}/10</span>
                ) : (
                  <span className="rp-pill none">Skipped</span>
                )}
                <ChevronDown className="rp-chev" size={18} />
              </summary>

              <div className="rp-qbody">
                <div className="rp-cols">
                  <div className="rp-box">
                    <h4>Your answer</h4>
                    <p>{q.answer || "No answer was submitted."}</p>
                  </div>
                  <div className="rp-box">
                    <h4>Feedback</h4>
                    <p>{q.feedback || "No feedback for this question."}</p>
                    {rubric.length > 0 && <Bars items={rubric} />}
                  </div>
                </div>

                {q.expectedAnswer && (
                  <div className="rp-expected">
                    <h4>Expected answer</h4>
                    <p>{q.expectedAnswer}</p>
                    {q.mustMention.length > 0 && (
                      <>
                        <h5>A strong answer covers</h5>
                        <ul className="rp-checks">
                          {q.mustMention.map((m) => {
                            const missed = answeredQ && q.missedPoints.includes(m);
                            const hit = answeredQ && !missed;
                            return (
                              <li key={m} className={missed ? "miss" : hit ? "hit" : ""}>
                                <span aria-hidden="true">{missed ? "✗" : hit ? "✓" : "•"}</span>
                                {m}
                              </li>
                            );
                          })}
                        </ul>
                      </>
                    )}
                  </div>
                )}
              </div>
            </details>
          );
        })}
      </section>

      {/* ───────── next step ───────── */}
      <section className="rp-cta">
        <div>
          <h2 className="display">{worst && worst[1] < 7 ? `Next: practise ${worst[0]}` : "Keep the streak going"}</h2>
          <p>
            {worst && worst[1] < 7
              ? `${worst[0]} scored ${worst[1]}/10 this time. Another round is the fastest way to improve it.`
              : "Take another interview and watch your progress graph grow."}
          </p>
        </div>
        <Link href="/interview" className="rp-btn primary">
          Start another interview <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  );
}