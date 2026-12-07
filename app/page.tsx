import Link from "next/link";
import { Show } from "@clerk/nextjs";

import {
  ArrowRight,
  Bot,
  ClipboardCheck,
  Code,
  FileText,
  Menu,
  Mic,
  Sparkles,
  TrendingUp,
  User,
  Volume2,
} from "lucide-react";
import UserMenu from "@/components/layout/userMenu";
import CardSpotlight from "@/components/CardSpotlight";
// ───────── edit these ─────────
const GITHUB_URL = "https://github.com/Sakshi123509/Mockmind";

const navLinks = [
  { href: "#top", label: "Home" },
  { href: "#features", label: "Features" },
  { href: "#how", label: "How it works" },
  { href: "#roles", label: "Roles" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];

const featureMenu = [
  {
    href: "/resume",
    title: "Resume Studio",
    text: "ATS score, JD match, rewrite",
  },
  {
    href: "/interview",
    title: "Interview Arena",
    text: "Voice interviews in 4 modes",
  },
  {
    href: "/code-tutor",
    title: "Code Tutor",
    text: "Find bugs, hear explanations",
  },
  { href: "/assessments", title: "Assessments", text: "Timed mock tests" },
  { href: "/coach", title: "Placement Coach", text: "Chat with your own data" },
  {
    href: "/dashboard",
    title: "Readiness Dashboard",
    text: "Scores and weak topics",
  },
];

const roleMenu = [
  {
    href: "/interview?role=MERN",
    title: "MERN Stack Developer",
    text: "React, Node, Express, MongoDB",
  },
  {
    href: "/interview?role=FRONTEND",
    title: "Frontend Developer",
    text: "HTML, CSS, React, performance",
  },
  {
    href: "/interview?role=JAVA",
    title: "Java Full Stack Developer",
    text: "Java, Spring Boot, SQL",
  },
  {
    href: "/interview?role=AI_ENGINEER",
    title: "AI Engineer",
    text: "LLMs, RAG, embeddings",
  },
];

const stats = [
  { value: "4", label: "Interview modes" },
  { value: "8+", label: "Job roles" },
  { value: "10", label: "Timed assessments" },
  { value: "AI", label: "Voice powered" },
];

const rounds = [
  "Service-based company rounds",
  "Product-based company rounds",
  "Campus HR rounds",
  "Technical + DSA rounds",
];

const features = [
  {
    icon: FileText,
    title: "Resume Studio",
    text: "ATS score, missing keywords, job-description match and a rewritten resume in PDF and Word, with a before and after score.",
  },
  {
    icon: Mic,
    title: "Interview Arena",
    text: "Voice interviews in four modes: resume-based, role-based, DSA and HR. One question at a time, scored against an expected answer.",
  },
  {
    icon: Code,
    title: "Code Tutor",
    text: "Paste any code. Find the bug, hear a teacher-style explanation, and learn how to explain it in an interview.",
  },
  {
    icon: ClipboardCheck,
    title: "Mock Assessments",
    text: "Timed tests on DSA, aptitude, OOPS, DBMS, CN and OS with auto-grading and a code-debugging question.",
  },
  {
    icon: Bot,
    title: "Placement Coach",
    text: "A chatbot that knows your resume, your reports and your weak topics, and tells you what to practise next.",
  },
  {
    icon: TrendingUp,
    title: "Readiness Dashboard",
    text: "One score that combines ATS, interviews, assessments and tutor progress, with your trend over time.",
  },
];

const steps = [
  {
    title: "Upload your resume",
    text: "We score it for ATS and remember it so your interview questions come from your own projects.",
  },
  {
    title: "Practise like it's real",
    text: "Voice interviews, timed tests and code tutoring, all based on your profile and target role.",
  },
  {
    title: "Get scored honestly",
    text: "Every answer is compared with an expected answer, so feedback is specific, not generic.",
  },
  {
    title: "Fix your gaps",
    text: "Weak topics feed your next practice round until your readiness score climbs.",
  },
];

const roles = [
  "MERN Stack Developer",
  "Java Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "AI Engineer",
  "ML Developer",
  "UI/UX Designer",
  "Cloud Engineer ",
  "DevOps Engineer",
  "Data Analyst",
  "Business Analyst",
  "DSA: Easy",
  "DSA: Medium",
  "DSA: Hard",
  "HR Interview",
  "Core CS: OOPS, DBMS, CN, OS",
];

const faqs = [
  {
    q: "What is MockMind?",
    a: "MockMind is an AI-powered placement-preparation platform that connects your resume, interviews, code practice and assessments into one readiness score.",
  },
  {
    q: "Is MockMind free to use?",
    a: "MockMind is built as a placement-practice project and is free to use. There is no paid plan.",
  },
  {
    q: "How are the interview questions generated?",
    a: "One question at a time, from your own resume or from an expert knowledge base for the role you pick. This keeps questions specific to you instead of generic.",
  },
  {
    q: "Do I need a microphone?",
    a: "Yes, interviews are voice-based, like a real one. Chrome or Edge on a laptop gives the best speech recognition.",
  },
  {
    q: "How is the ATS score calculated?",
    a: "Part of it comes from rules (sections, formatting, contact details) and part from an AI review of keywords, impact and clarity. The same method scores your rewritten resume, so before and after are comparable.",
  },
  {
    q: "Who can see my resume?",
    a: "Your resume is stored against your account and used only to generate your own questions and feedback.",
  },
  {
    q: "Which roles and subjects are covered?",
    a: "MERN, Java, frontend, backend, AI, ML, DevOps and analyst roles, DSA at three levels, HR rounds, and core CS (OOPS, DBMS, CN, OS).",
  },
];

// one footer column per product phase
const phases = [
  {
    n: "PHASE 1",
    title: "Resume Studio",
    href: "/resume",
    points: [
      "Upload PDF, read and chunk it",
      "ATS score and missing keywords",
      "Job-description match",
      "Rewrite to PDF or Word",
    ],
  },
  {
    n: "PHASE 2",
    title: "Interview Arena",
    href: "/interview",
    points: [
      "Resume, role, DSA and HR modes",
      "Voice-based, one question at a time",
      "Score vs expected answer",
      "Final report",
    ],
  },
  {
    n: "PHASE 3",
    title: "Code Tutor",
    href: "/code-tutor",
    points: [
      "Paste code, find the bug",
      "Spoken teacher-style explanation",
      "How to explain it in an interview",
    ],
  },
  {
    n: "PHASE 4",
    title: "Assessments",
    href: "/assessments",
    points: [
      "DSA, aptitude, OOPS, DBMS, CN, OS",
      "Timed tests with auto-grading",
      "Code-debugging question",
    ],
  },
  {
    n: "PHASE 5",
    title: "Coach and Dashboard",
    href: "/dashboard",
    points: [
      "Readiness score and trends",
      "Weak topics that guide practice",
      "RAG coach chatbot",
    ],
  },
];

const css = (vars: Record<string, string | number>) =>
  vars as React.CSSProperties;

export default function HomePage() {
  return (
    <div id="top">
      {/* ───────── navbar ───────── */}
      <header className="nav">
        <div className="scroll-progress" aria-hidden="true" />
        <div className="container-x nav-inner">
          <Link href="/" className="logo display">
            <span className="logo-mark" aria-hidden="true" />
            MockMind
          </Link>

          <nav className="nav-links" aria-label="Main">
            <a href="#top">Home</a>

            <div className="dd">
              <button type="button" className="dd-btn" aria-haspopup="true">
                Features
              </button>
              <div className="dd-menu">
                <div className="dd-panel">
                  {featureMenu.map((m) => (
                    <Link key={m.href} href={m.href}>
                      <b>{m.title}</b>
                      <span>{m.text}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="dd">
              <button type="button" className="dd-btn" aria-haspopup="true">
                Roles
              </button>
              <div className="dd-menu">
                <div className="dd-panel compact">
                  {roleMenu.map((m) => (
                    <Link key={m.href} href={m.href}>
                      <b>{m.title}</b>
                      <span>{m.text}</span>
                    </Link>
                  ))}
                  <a href="#roles" className="dd-all">
                    View all roles
                  </a>
                </div>
              </div>
            </div>

            <a href="#faq">FAQ</a>
          </nav>

          <div className="nav-actions">
            <Show when="signed-out">
              <Link href="/sign-in" className="btn-ghost">
                Login
              </Link>
              <Link href="/sign-up" className="btn-glow">
                Get Started Free
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard" className="btn-glow">
                Dashboard
              </Link>
              <UserMenu />
            </Show>

            <details className="mobile-menu">
              <summary aria-label="Open menu">
                <Menu size={20} aria-hidden="true" />
              </summary>
              <nav aria-label="Mobile">
                {navLinks.map((l) => (
                  <a key={l.href} href={l.href}>
                    {l.label}
                  </a>
                ))}
                <Show when="signed-out">
                  <Link href="/sign-in">Login</Link>
                </Show>
                <Show when="signed-in">
                  <Link href="/profile">My profile</Link>
                </Show>
              </nav>
            </details>
          </div>
        </div>
      </header>

      <main className="container-x">
        <CardSpotlight />
        {/* ───────── hero ───────── */}
        <section className="hero-center">
          <span className="chip fade-up">
            <Sparkles size={14} aria-hidden="true" /> AI placement prep, built
            around your resume
          </span>

          <h1 className="display fade-up" style={css({ "--d": ".1s" })}>
            Crack your placements with an AI that{" "}
            <span className="gradient-text">knows your resume</span>
          </h1>

          <p className="lead fade-up" style={css({ "--d": ".2s" })}>
            Analyse your resume, rehearse voice interviews, debug code with a
            tutor, and track one readiness score that tells you exactly what to
            fix next.
          </p>

          <div className="cta-row fade-up" style={css({ "--d": ".3s" })}>
            <Link href="/sign-up" className="btn-glow">
              Start practising free <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a href="#how" className="btn-ghost">
              See how it works
            </a>
          </div>

          {/* live interview window */}
          <div
            className="glass window fade-up "
            style={css({ "--d": ".4s" })}
            aria-hidden="true"
          >
            <div className="window-bar">
              <span className="dots">
                <i />
                <i />
                <i />
              </span>
              <span className="muted small">MockMind · Live interview</span>
              <span className="live">
                <span className="live-dot" /> LIVE
              </span>
            </div>

            <div className="window-body">
              <div className="pane pane-you bg-panel1">
                <div className="avatar quiet">
                  <User size={28} />
                </div>
                <div className="wave">
                  {Array.from({ length: 18 }).map((_, i) => (
                    <span key={i} style={css({ "--i": i })} />
                  ))}
                </div>
                <span className="pane-tag">
                  <span className="rec-dot" /> You
                </span>
              </div>

              <div className="pane pane-ai bg-panel2">
                <div className="avatar pulse-ring">
                  <Volume2 size={26} />
                </div>
                <strong className="display">MockMind</strong>
                <span className="chip">MERN Stack Developer · Resume mode</span>
                <div className="caption">
                  Tell me about a challenging project from your resume
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── stats ───────── */}
        <section className="stats reveal" aria-label="MockMind at a glance">
          {stats.map((s) => (
            <div key={s.label} className="stat">
              <b>{s.value}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </section>
        {/* ───────── 3D scroll stack ───────── */}
        <section
          className="stack3d-wrap"
          aria-label="How MockMind layers connect"
        >
          <div className="stack3d-sticky">
            <div className="center-head">
              <span className="chip">One connected stack</span>
              <h2 className="display">Every tool feeds the next one</h2>
            </div>
            <div className="stack3d-scene" aria-hidden="true">
              <div className="stack3d">
                <div className="layer" style={css({ "--i": 0 })}>
                  <span>
                    <FileText size={20} /> Resume Studio
                  </span>
                  <b>ATS 82</b>
                </div>
                <div className="layer" style={css({ "--i": 1 })}>
                  <span>
                    <Mic size={20} /> Interview Arena
                  </span>
                  <b>7.4 / 10</b>
                </div>
                <div className="layer" style={css({ "--i": 2 })}>
                  <span>
                    <Code size={20} /> Code Tutor
                  </span>
                  <b>3 bugs fixed</b>
                </div>
                <div className="layer" style={css({ "--i": 3 })}>
                  <span>
                    <TrendingUp size={20} /> Readiness
                  </span>
                  <b>76</b>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── round styles ───────── */}
        <section className="section" style={{ paddingBottom: 0 }}>
          <p className="eyebrow">Practise for every kind of round</p>
          <div className="chip-row">
            {rounds.map((r) => (
              <span key={r} className="role-chip">
                {r}
              </span>
            ))}
          </div>
        </section>

        {/* ───────── features ───────── */}
        <section id="features" className="section">
          <div className="center-head reveal">
            <span className="chip">Everything in one place</span>
            <h2 className="display">One platform instead of five tabs</h2>
            <p className="muted">
              Most prep tools are separate islands. MockMind connects them, so
              your resume shapes your interviews and your mistakes shape your
              practice.
            </p>
          </div>

          <div className="grid-3">
            {features.map(({ icon: Icon, title, text }) => (
              <article key={title} className="glass interactive feature reveal">
                <div className="icon-box">
                  <Icon size={22} aria-hidden="true" />
                </div>
                <h3 className="display">{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ───────── how it works ───────── */}
        <section id="how" className="section">
          <div className="center-head reveal">
            <span className="chip">The loop</span>
            <h2 className="display">Practise, get scored, fix, repeat</h2>
          </div>

          <div className="steps">
            {steps.map((s, i) => (
              <div key={s.title} className="glass step reveal">
                <img
                  src={
                    [
                      "/Assests/steps/step1.jpg",
                      "/Assests/steps/step2.jpg",
                      "/Assests/steps/step3.jpg",
                      "/Assests/steps/step4.jpg",
                    ][i]
                  }
                  alt={s.title}
                  className="step-img"
                />
                <h3 className="display">{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ───────── roles ───────── */}
        <section id="roles" className="section">
          <div className="center-head reveal">
            <span className="chip">{roles.length} tracks available</span>
            <h2 className="display">
              Practise for <span className="gradient-text">any role</span>
            </h2>
            <p className="muted">
              From web & backend to AI, DevOps & analytics, +DSA, HR and core
              CS.
            </p>
          </div>

          <div className="chip-row reveal">
            {roles.map((r) => (
              <span key={r} className="role-chip">
                {r}
              </span>
            ))}
          </div>
        </section>

        {/* ───────── FAQ ───────── */}
        <section id="faq" className="section">
          <div className="center-head reveal">
            <span className="chip">FAQ</span>
            <h2 className="display">Questions & Answers</h2>
          </div>

          <div className="faq">
            {faqs.map((f) => (
              <details key={f.q} className="glass reveal">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ───────── CTA ───────── */}
        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="glass cta-band reveal cta-background">
            <h2 className="display">
              Ready to see where you{" "}
              <span className="gradient-text">really</span> stand?
            </h2>
            <p>
              Upload your resume and get your ATS score and first interview
              questions in minutes.
            </p>
            <Link href="/sign-up" className="btn-glow">
              Create free account <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      {/* ───────── footer: one column per phase ───────── */}
      <footer id="contact" className="site-footer">
        <div className="container-x">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link href="/" className="logo display">
                <span className="logo-mark" aria-hidden="true" />
                MockMind
              </Link>
              <p>
                An AI placement-preparation platform that connects your resume,
                interviews, code practice and assessments into one readiness
                score.
              </p>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                View on GitHub
              </a>
            </div>

            {phases.map((p) => (
              <div key={p.title} className="footer-col">
                <span className="phase">{p.n}</span>
                <h4 className="display">
                  <Link href={p.href}>{p.title}</Link>
                </h4>
                <ul>
                  {p.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} MockMind AI. Final-year B.Tech
              project.
            </span>
            <span>Built with Next.js, Prisma, Pinecone and Groq</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
