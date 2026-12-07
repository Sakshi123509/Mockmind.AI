// "use client";

// import { useEffect, useRef, useState } from "react";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import {
//   AlertTriangle,
//   CheckCircle2,
//   Circle,
//   Loader2,
//   Mic,
// } from "lucide-react";
// import VoiceScope, { type ScopePhase } from "@/components/interview/VoiceScope"
// import { ROLES, isRole } from "@/lib/roles";

// // @ts-expect-error CSS is handled by the Next.js bundler.
// import "./interview.css";

// /* ───────── data ───────── */
// type ModeKey = "RESUME" | "ROLE" | "DSA" | "HR";
// type Level = "EASY" | "MEDIUM" | "HARD";
// type MicState = "idle" | "asking" | "on" | "denied" | "unsupported";
// type ResumeInfo =
//   | { state: "loading" }
//   | { state: "none" }
//   | { state: "ready"; fileName: string };

// const MODES: {
//   key: ModeKey;
//   title: string;
//   blurb: string;
//   usesRole: boolean;
//   rounds: string[];
//   samples: string[];
// }[] = [
//   {
//     key: "RESUME",
//     title: "Resume interview",
//     blurb: "Questions about your own projects and skills.",
//     usesRole: true,
//     rounds: [
//       "Your projects",
//       "The skills you listed",
//       "Follow-ups on weaker answers",
//     ],
//     samples: [
//       "You built a REST API in one of your projects. How did you decide who could call which endpoint?",
//       "Pick the project you are proudest of. What was the hardest bug, and how did you find it?",
//       "You list SQL under skills. Tell me about a query that was slow and how you fixed it.",
//     ],
//   },
//   {
//     key: "ROLE",
//     title: "Role interview",
//     blurb: "Technical questions for the role you choose.",
//     usesRole: true,
//     rounds: ["Fundamentals", "Practical scenarios", "Debugging and design"],
//     samples: [
//       "What happens between typing a URL and seeing the page?",
//       "How would you stop a form from being submitted twice?",
//       "When would you add a database index, and when would it hurt?",
//     ],
//   },
//   {
//     key: "DSA",
//     title: "DSA interview",
//     blurb: "Explain how you would solve a problem and what it costs.",
//     usesRole: false,
//     rounds: [
//       "Understand the problem",
//       "Approach and complexity",
//       "Edge cases and a harder variant",
//     ],
//     samples: [
//       "Given a sorted array with duplicates, how would you find the first position of a target?",
//       "How would you check whether a linked list has a cycle? What is the time and space cost?",
//       "You solved it with a hash map. Can you do it with constant extra space?",
//     ],
//   },
//   {
//     key: "HR",
//     title: "HR interview",
//     blurb: "Behavioural and situational questions.",
//     usesRole: false,
//     rounds: ["About you", "Teamwork and conflict", "Pressure and goals"],
//     samples: [
//       "Tell me about a time you disagreed with a teammate. What did you do?",
//       "Describe a deadline you almost missed. What changed after that?",
//       "Where do you want to be in five years, and how does this role help?",
//     ],
//   },
// ];
 
// const LEVELS: { key: Level; label: string }[] = [
//   { key: "EASY", label: "Easy" },
//   { key: "MEDIUM", label: "Medium" },
//   { key: "HARD", label: "Hard" },
// ];

// const PHASE_TEXT: Record<ScopePhase, string> = {
//   speaking: "Interviewer is asking",
//   listening: "Your turn to answer",
//   thinking: "Scoring your answer",
// };

// const TYPE_MS = 24; // typing speed of the preview question
// const MIN_Q = 5;
// const MAX_Q = 12;

// /* ───────── page ───────── */
// export default function InterviewArenaPage() {
//   const router = useRouter();

//   const [resume, setResume] = useState<ResumeInfo>({ state: "loading" });
//   const [mode, setMode] = useState<ModeKey>("ROLE");
//   const [role, setRole] = useState<string>(ROLES[0]);
//   const [level, setLevel] = useState<Level>("MEDIUM");
//   const [count, setCount] = useState(8);
//   const [starting, setStarting] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   // preview state
//   const [qi, setQi] = useState(0);
//   const [phase, setPhase] = useState<ScopePhase>("speaking");
//   const [typed, setTyped] = useState("");

//   // microphone test
//   const [mic, setMic] = useState<MicState>("idle");
//   const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
//   const stopMic = useRef<(() => void) | null>(null);
//   const [speech, setSpeech] = useState<boolean | null>(null);

//   const touched = useRef(false);
//   const current = MODES.find((m) => m.key === mode)!;
//   const question = current.samples[qi % current.samples.length];

//   /* load the saved resume and target role */
//   useEffect(() => {
//     let alive = true;
//     fetch("/api/resume", { cache: "no-store" })
//       .then((r) => (r.ok ? r.json() : null))
//       .then((d) => {
//         if (!alive) return;
//         if (d?.resume) {
//           setResume({ state: "ready", fileName: d.resume.fileName });
//           if (!touched.current) setMode("RESUME");
//         } else {
//           setResume({ state: "none" });
//         }
//         if (isRole(d?.targetRole)) setRole(d.targetRole);
//       })
//       .catch(() => alive && setResume({ state: "none" }));
//     return () => {
//       alive = false;
//     };
//   }, []);

//   /* does this browser support speech recognition? */
//   useEffect(() => {
//     setSpeech(
//       "SpeechRecognition" in window || "webkitSpeechRecognition" in window,
//     );
//   }, []);

//   /* preview: type the question, then listen, then think, then the next question */
//   useEffect(() => {
//     const reduce = window.matchMedia(
//       "(prefers-reduced-motion: reduce)",
//     ).matches;
//     let cancelled = false;
//     const timers: number[] = [];
//     const at = (ms: number, fn: () => void) =>
//       timers.push(window.setTimeout(() => !cancelled && fn(), ms));

//     setPhase("speaking");
//     if (reduce) {
//       setTyped(question);
//     } else {
//       setTyped("");
//       let i = 0;
//       const id = window.setInterval(() => {
//         i += 1;
//         setTyped(question.slice(0, i));
//         if (i >= question.length) window.clearInterval(id);
//       }, TYPE_MS);
//       timers.push(id);
//     }

//     const speakMs = question.length * TYPE_MS + 600;
//     at(speakMs, () => setPhase("listening"));
//     at(speakMs + 3800, () => setPhase("thinking"));
//     at(speakMs + 3800 + 1600, () => setQi((n) => n + 1));

//     return () => {
//       cancelled = true;
//       timers.forEach((id) => {
//         window.clearTimeout(id);
//         window.clearInterval(id);
//       });
//     };
//   }, [question]);

//   /* stop the microphone when leaving the page */
//   useEffect(() => () => stopMic.current?.(), []);

//   function pickMode(key: ModeKey) {
//     touched.current = true;
//     setMode(key);
//     setQi(0);
//   }

//   async function toggleMic() {
//     if (mic === "on") {
//       stopMic.current?.();
//       stopMic.current = null;
//       setAnalyser(null);
//       setMic("idle");
//       return;
//     }
//     if (!navigator.mediaDevices?.getUserMedia) {
//       setMic("unsupported");
//       return;
//     }
//     setMic("asking");
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//       const AudioCtx =
//         window.AudioContext ||
//         (window as unknown as { webkitAudioContext: typeof AudioContext })
//           .webkitAudioContext;
//       const ctx = new AudioCtx();
//       const source = ctx.createMediaStreamSource(stream);
//       const node = ctx.createAnalyser();
//       node.fftSize = 1024;
//       source.connect(node);
//       stopMic.current = () => {
//         stream.getTracks().forEach((t) => t.stop());
//         void ctx.close();
//       };
//       setAnalyser(node);
//       setMic("on");
//     } catch {
//       setMic("denied");
//     }
//   }

//   async function start() {
//     setStarting(true);
//     setError(null);
//     try {
//       const res = await fetch("/api/interview/start", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           mode,
//           role: current.usesRole ? role : null,
//           difficulty: level,
//           totalQuestions: count,
//         }),
//       });
//       const j = await res.json().catch(() => ({}));
//       if (!res.ok || !j.sessionId)
//         throw new Error(j.error ?? "Could not start the interview. Try again.");
//       router.push(`/interview/${j.sessionId}`);
//     } catch (e) {
//       setError((e as Error).message);
//       setStarting(false);
//     }
//   }

//   const resumeMissing = mode === "RESUME" && resume.state !== "ready";
//   const canStart = !starting && !resumeMissing;
//   const minutes = count * 3;

//   return (
//     <main className="container-x ia-page">
//       <header className="ia-head">
//         <h1 className="display">Practice the interview before the real one</h1>
//         <p>
//           Pick an interview type, set how hard it should be, and answer each
//           question by voice or by typing. You get a scored report when it ends.
//         </p>
//       </header>

//       <div className="ia-layout">
//         {/* ───────── setup ───────── */}
//         <section className="ia-config" aria-label="Interview setup">
//           <div className="ia-section">
//             <h2 className="display">Interview type</h2>
//             <div
//               className="ia-modes"
//               role="radiogroup"
//               aria-label="Interview type"
//             >
//               {MODES.map((m) => {
//                 const on = mode === m.key;
//                 const off = m.key === "RESUME" && resume.state === "none";
//                 return (
//                   <div
//                     key={m.key}
//                     className={`ia-mode${on ? " is-on" : ""}${off ? " is-off" : ""}`}
//                   >
//                     <button
//                       type="button"
//                       role="radio"
//                       aria-checked={on}
//                       aria-disabled={off}
//                       className="ia-mode-btn"
//                       onClick={() => !off && pickMode(m.key)}
//                     >
//                       <span className="ia-mode-title">{m.title}</span>
//                       <span className="ia-mode-blurb">{m.blurb}</span>
//                       <span className="ia-radio" aria-hidden="true" />
//                     </button>
//                     {off && (
//                       <p className="ia-mode-note">
//                         <Link href="/resume">Upload a resume</Link> to use this
//                         one.
//                       </p>
//                     )}
//                     <div className="ia-mode-more">
//                       <div>
//                         <ol
//                           className="ia-rounds"
//                           aria-label={`${m.title} rounds`}
//                         >
//                           {m.rounds.map((r) => (
//                             <li key={r}>{r}</li>
//                           ))}
//                         </ol>
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>

//           <div className="ia-section">
//             <h2 className="display">Settings</h2>
//             <div className="ia-settings">
//               {current.usesRole && (
//                 <div className="ia-field wide">
//                   <label htmlFor="ia-role">Role</label>
//                   <select
//                     id="ia-role"
//                     className="ia-select"
//                     value={role}
//                     onChange={(e) => setRole(e.target.value)}
//                   >
//                     {ROLES.map((r) => (
//                       <option key={r} value={r}>
//                         {r}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//               )}

//               <div className="ia-field">
//                 <span className="ia-label" id="ia-level-label">
//                   Difficulty
//                 </span>
//                 <div
//                   className="ia-seg"
//                   role="radiogroup"
//                   aria-labelledby="ia-level-label"
//                   style={{
//                     ["--i" as string]: LEVELS.findIndex((l) => l.key === level),
//                   }}
//                 >
//                   {LEVELS.map((l) => (
//                     <button
//                       key={l.key}
//                       type="button"
//                       role="radio"
//                       aria-checked={level === l.key}
//                       className={level === l.key ? "on" : ""}
//                       onClick={() => setLevel(l.key)}
//                     >
//                       {l.label}
//                     </button>
//                   ))}
//                 </div>
//               </div>

//               <div className="ia-field">
//                 <label htmlFor="ia-count">
//                   Questions: <b>{count}</b>
//                 </label>
//                 <input
//                   id="ia-count"
//                   className="ia-range"
//                   type="range"
//                   min={MIN_Q}
//                   max={MAX_Q}
//                   value={count}
//                   onChange={(e) => setCount(Number(e.target.value))}
//                   style={{
//                     ["--fill" as string]: `${((count - MIN_Q) / (MAX_Q - MIN_Q)) * 100}%`,
//                   }}
//                 />
//               </div>
//             </div>
//           </div>

//           <div className="ia-start">
//             <p className="ia-summary">
//               {current.title} with {count} questions at {level.toLowerCase()}{" "}
//               difficulty. It takes about {minutes} minutes.
//             </p>
//             <button
//               type="button"
//               className="ia-go"
//               onClick={start}
//               disabled={!canStart}
//             >
//               {starting && <Loader2 size={18} className="ia-spin" />}
//               {starting ? "Preparing your interview" : "Start interview"}
//             </button>
//           </div>
//           {resumeMissing && resume.state === "none" && (
//             <p className="ia-error" role="alert">
//               A resume interview needs a resume.{" "}
//               <Link href="/resume">Upload one</Link> or choose another type.
//             </p>
//           )}
//           {error && (
//             <p className="ia-error" role="alert">
//               {error}
//             </p>
//           )}
//         </section>

//         {/* ───────── preview + checks ───────── */}
//         <aside
//           className="ia-stage-wrap"
//           aria-label="Session preview and readiness checks"
//         >
//           <div className="ia-stage">
//             <div className="ia-stage-top" aria-hidden="true">
//               <span className="ia-live">Session preview</span>
//               <span>{PHASE_TEXT[phase]}</span>
//             </div>

//             <div aria-hidden="true">
//               <VoiceScope phase={phase} analyser={analyser} />
//               <p className="ia-question">
//                 {typed}
//                 {phase === "speaking" && <span className="ia-caret" />}
//               </p>
//             </div>

//             <div className="ia-checks">
//               <h2 className="display">Before you start</h2>

//               {resume.state === "loading" && (
//                 <div className="ia-check idle">
//                   <Circle size={16} />
//                   <span>Checking for your resume</span>
//                 </div>
//               )}
//               {resume.state === "ready" && (
//                 <div className="ia-check ok">
//                   <CheckCircle2 size={16} />
//                   <span>
//                     <b>Resume found</b>
//                     {resume.fileName}
//                   </span>
//                 </div>
//               )}
//               {resume.state === "none" && (
//                 <div className="ia-check warn">
//                   <AlertTriangle size={16} />
//                   <span>
//                     <b>No resume uploaded</b>
//                     <Link href="/resume">Upload one</Link> for resume questions.
//                   </span>
//                 </div>
//               )}

//               <div
//                 className={`ia-check ${mic === "on" ? "ok" : mic === "denied" || mic === "unsupported" ? "warn" : "idle"}`}
//               >
//                 {mic === "on" ? (
//                   <CheckCircle2 size={16} />
//                 ) : mic === "denied" || mic === "unsupported" ? (
//                   <AlertTriangle size={16} />
//                 ) : (
//                   <Circle size={16} />
//                 )}
//                 <span>
//                   <b>Microphone</b>
//                   {mic === "idle" && "Not tested yet."}
//                   {mic === "asking" && "Waiting for your permission."}
//                   {mic === "on" && "Working. Speak and watch the green line."}
//                   {mic === "denied" &&
//                     "Blocked. Allow it in the address bar, or type your answers."}
//                   {mic === "unsupported" && "This browser cannot record audio."}
//                 </span>
//                 <button
//                   type="button"
//                   className="ia-mic"
//                   aria-pressed={mic === "on"}
//                   onClick={toggleMic}
//                   disabled={mic === "asking" || mic === "unsupported"}
//                 >
//                   <Mic size={14} />
//                   {mic === "on" ? "Stop test" : "Test microphone"}
//                 </button>
//               </div>

//               <div
//                 className={`ia-check ${speech === true ? "ok" : speech === false ? "warn" : "idle"}`}
//               >
//                 {speech === true ? (
//                   <CheckCircle2 size={16} />
//                 ) : speech === false ? (
//                   <AlertTriangle size={16} />
//                 ) : (
//                   <Circle size={16} />
//                 )}
//                 <span>
//                   <b>Voice answers</b>
//                   {speech === true && "Your browser can turn speech into text."}
//                   {speech === false &&
//                     "Use Chrome or Edge for voice answers. You can type instead."}
//                   {speech === null && "Checking."}
//                 </span>
//               </div>
//             </div>
//           </div>
//         </aside>
//       </div>
//     </main>
//   );
// }

"use client";
// app/(app)/interview/page.tsx — Interview arena: pick the interview, set it up, check the mic, start.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Circle, Loader2, Mic } from "lucide-react";
import VoiceScope, { type ScopePhase } from "@/components/interview/VoiceScope";
import { ROLES, isRole } from "@/lib/roles";

// @ts-expect-error CSS is handled by the Next.js bundler.
import "./interview.css";

/* ───────── data ───────── */
type ModeKey = "RESUME" | "ROLE" | "DSA" | "HR";
type Level = "EASY" | "MEDIUM" | "HARD";
type MicState = "idle" | "asking" | "on" | "denied" | "unsupported";
type ResumeInfo = { state: "loading" } | { state: "none" } | { state: "ready"; fileName: string };

const MODES: {
  key: ModeKey;
  title: string;
  blurb: string;
  usesRole: boolean;
  rounds: string[];
  samples: string[];
}[] = [
  {
    key: "RESUME",
    title: "Resume interview",
    blurb: "Questions about your own projects and skills.",
    usesRole: true,
    rounds: ["Your projects", "The skills you listed", "Follow-ups on weaker answers"],
    samples: [
      "You built a REST API in one of your projects. How did you decide who could call which endpoint?",
      "Pick the project you are proudest of. What was the hardest bug, and how did you find it?",
      "You list SQL under skills. Tell me about a query that was slow and how you fixed it.",
    ],
  },
  {
    key: "ROLE",
    title: "Role interview",
    blurb: "Technical questions for the role you choose.",
    usesRole: true,
    rounds: ["Fundamentals", "Practical scenarios", "Debugging and design"],
    samples: [
      "What happens between typing a URL and seeing the page?",
      "How would you stop a form from being submitted twice?",
      "When would you add a database index, and when would it hurt?",
    ],
  },
  {
    key: "DSA",
    title: "DSA interview",
    blurb: "Explain how you would solve a problem and what it costs.",
    usesRole: false,
    rounds: ["Understand the problem", "Approach and complexity", "Edge cases and a harder variant"],
    samples: [
      "Given a sorted array with duplicates, how would you find the first position of a target?",
      "How would you check whether a linked list has a cycle? What is the time and space cost?",
      "You solved it with a hash map. Can you do it with constant extra space?",
    ],
  },
  {
    key: "HR",
    title: "HR interview",
    blurb: "Behavioural and situational questions.",
    usesRole: false,
    rounds: ["About you", "Teamwork and conflict", "Pressure and goals"],
    samples: [
      "Tell me about a time you disagreed with a teammate. What did you do?",
      "Describe a deadline you almost missed. What changed after that?",
      "Where do you want to be in five years, and how does this role help?",
    ],
  },
];

const LEVELS: { key: Level; label: string }[] = [
  { key: "EASY", label: "Easy" },
  { key: "MEDIUM", label: "Medium" },
  { key: "HARD", label: "Hard" },
];

const PHASE_TEXT: Record<ScopePhase, string> = {
  speaking: "Interviewer is asking",
  listening: "Your turn to answer",
  thinking: "Scoring your answer",
};

const TYPE_MS = 24; // typing speed of the preview question
const MIN_Q = 5;
const MAX_Q = 12;

/* ───────── page ───────── */
export default function InterviewArenaPage() {
  const router = useRouter();

  const [resume, setResume] = useState<ResumeInfo>({ state: "loading" });
  const [mode, setMode] = useState<ModeKey>("ROLE");
  const [role, setRole] = useState<string>(ROLES[0]);
  const [level, setLevel] = useState<Level>("MEDIUM");
  const [count, setCount] = useState(8);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // preview state
  const [qi, setQi] = useState(0);
  const [phase, setPhase] = useState<ScopePhase>("speaking");
  const [typed, setTyped] = useState("");

  // microphone test
  const [mic, setMic] = useState<MicState>("idle");
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const stopMic = useRef<(() => void) | null>(null);
  const [speech, setSpeech] = useState<boolean | null>(null);

  const touched = useRef(false);
  const current = MODES.find((m) => m.key === mode)!;
  const question = current.samples[qi % current.samples.length];

  /* load the saved resume and target role */
  useEffect(() => {
    let alive = true;
    fetch("/api/resume", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive) return;
        if (d?.resume) {
          setResume({ state: "ready", fileName: d.resume.fileName });
          if (!touched.current) setMode("RESUME");
        } else {
          setResume({ state: "none" });
        }
        if (isRole(d?.targetRole)) setRole(d.targetRole);
      })
      .catch(() => alive && setResume({ state: "none" }));
    return () => {
      alive = false;
    };
  }, []);

  /* does this browser support speech recognition? */
  useEffect(() => {
    setSpeech("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
  }, []);

  /* preview: type the question, then listen, then think, then the next question */
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(() => !cancelled && fn(), ms));

    setPhase("speaking");
    if (reduce) {
      setTyped(question);
    } else {
      setTyped("");
      let i = 0;
      const id = window.setInterval(() => {
        i += 1;
        setTyped(question.slice(0, i));
        if (i >= question.length) window.clearInterval(id);
      }, TYPE_MS);
      timers.push(id);
    }

    const speakMs = question.length * TYPE_MS + 600;
    at(speakMs, () => setPhase("listening"));
    at(speakMs + 3800, () => setPhase("thinking"));
    at(speakMs + 3800 + 1600, () => setQi((n) => n + 1));

    return () => {
      cancelled = true;
      timers.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
    };
  }, [question]);

  /* stop the microphone when leaving the page */
  useEffect(() => () => stopMic.current?.(), []);

  function pickMode(key: ModeKey) {
    touched.current = true;
    setMode(key);
    setQi(0);
  }

  async function toggleMic() {
    if (mic === "on") {
      stopMic.current?.();
      stopMic.current = null;
      setAnalyser(null);
      setMic("idle");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setMic("unsupported");
      return;
    }
    setMic("asking");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const node = ctx.createAnalyser();
      node.fftSize = 1024;
      source.connect(node);
      stopMic.current = () => {
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close();
      };
      setAnalyser(node);
      setMic("on");
    } catch {
      setMic("denied");
    }
  }

  async function start() {
    setStarting(true);
    setError(null);
    try {
      const res = await fetch("/api/interview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          role: current.usesRole ? role : null,
          difficulty: level,
          totalQuestions: count,
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.sessionId) throw new Error(j.error ?? "Could not start the interview. Try again.");
      router.push(`/interview/${j.sessionId}`);
    } catch (e) {
      setError((e as Error).message);
      setStarting(false);
    }
  }

  const resumeMissing = mode === "RESUME" && resume.state !== "ready";
  const canStart = !starting && !resumeMissing && speech !== false; // voice answers are required
  const minutes = count * 3;

  return (
    <main className="container-x ia-page">
      <header className="ia-head">
        <h1 className="display">Practice the interview before the real one</h1>
        <p>
          Pick an interview type, set how hard it should be, and answer every question out loud. Allow your camera and
          microphone when the interview room opens. You get a scored report when it ends.
        </p>
      </header>

      <div className="ia-layout">
        {/* ───────── setup ───────── */}
        <section className="ia-config" aria-label="Interview setup">
          <div className="ia-section">
            <h2 className="display">Interview type</h2>
            <div className="ia-modes" role="radiogroup" aria-label="Interview type">
              {MODES.map((m) => {
                const on = mode === m.key;
                const off = m.key === "RESUME" && resume.state === "none";
                return (
                  <div key={m.key} className={`ia-mode${on ? " is-on" : ""}${off ? " is-off" : ""}`}>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-disabled={off}
                      className="ia-mode-btn"
                      onClick={() => !off && pickMode(m.key)}
                    >
                      <span className="ia-mode-title">{m.title}</span>
                      <span className="ia-mode-blurb">{m.blurb}</span>
                      <span className="ia-radio" aria-hidden="true" />
                    </button>
                    {off && (
                      <p className="ia-mode-note">
                        <Link href="/resume">Upload a resume</Link> to use this one.
                      </p>
                    )}
                    <div className="ia-mode-more">
                      <div>
                        <ol className="ia-rounds" aria-label={`${m.title} rounds`}>
                          {m.rounds.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="ia-section">
            <h2 className="display">Settings</h2>
            <div className="ia-settings">
              {current.usesRole && (
                <div className="ia-field wide">
                  <label htmlFor="ia-role">Role</label>
                  <select id="ia-role" className="ia-select" value={role} onChange={(e) => setRole(e.target.value)}>
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="ia-field">
                <span className="ia-label" id="ia-level-label">
                  Difficulty
                </span>
                <div
                  className="ia-seg"
                  role="radiogroup"
                  aria-labelledby="ia-level-label"
                  style={{ ["--i" as string]: LEVELS.findIndex((l) => l.key === level) }}
                >
                  {LEVELS.map((l) => (
                    <button
                      key={l.key}
                      type="button"
                      role="radio"
                      aria-checked={level === l.key}
                      className={level === l.key ? "on" : ""}
                      onClick={() => setLevel(l.key)}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ia-field">
                <label htmlFor="ia-count">
                  Questions: <b>{count}</b>
                </label>
                <input
                  id="ia-count"
                  className="ia-range"
                  type="range"
                  min={MIN_Q}
                  max={MAX_Q}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  style={{ ["--fill" as string]: `${((count - MIN_Q) / (MAX_Q - MIN_Q)) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div className="ia-start">
            <p className="ia-summary">
              {current.title} with {count} questions at {level.toLowerCase()} difficulty. It takes about {minutes}{" "}
              minutes.
            </p>
            <button type="button" className="ia-go" onClick={start} disabled={!canStart}>
              {starting && <Loader2 size={18} className="ia-spin" />}
              {starting ? "Preparing your interview" : "Start interview"}
            </button>
          </div>
          {resumeMissing && resume.state === "none" && (
            <p className="ia-error" role="alert">
              A resume interview needs a resume. <Link href="/resume">Upload one</Link> or choose another type.
            </p>
          )}
          {speech === false && (
            <p className="ia-error" role="alert">
              This interview is answered by voice. Open MockMind in Chrome or Edge to start.
            </p>
          )}
          {error && (
            <p className="ia-error" role="alert">
              {error}
            </p>
          )}
        </section>

        {/* ───────── preview + checks ───────── */}
        <aside className="ia-stage-wrap" aria-label="Session preview and readiness checks">
          <div className="ia-stage">
            <div className="ia-stage-top" aria-hidden="true">
              <span className="ia-live">Session preview</span>
              <span>{PHASE_TEXT[phase]}</span>
            </div>

            <div aria-hidden="true">
              <VoiceScope phase={phase} analyser={analyser} />
              <p className="ia-question">
                {typed}
                {phase === "speaking" && <span className="ia-caret" />}
              </p>
            </div>

            <div className="ia-checks">
              <h2 className="display">Before you start</h2>

              {resume.state === "loading" && (
                <div className="ia-check idle">
                  <Circle size={16} />
                  <span>Checking for your resume</span>
                </div>
              )}
              {resume.state === "ready" && (
                <div className="ia-check ok">
                  <CheckCircle2 size={16} />
                  <span>
                    <b>Resume found</b>
                    {resume.fileName}
                  </span>
                </div>
              )}
              {resume.state === "none" && (
                <div className="ia-check warn">
                  <AlertTriangle size={16} />
                  <span>
                    <b>No resume uploaded</b>
                    <Link href="/resume">Upload one</Link> for resume questions.
                  </span>
                </div>
              )}

              <div className={`ia-check ${mic === "on" ? "ok" : mic === "denied" || mic === "unsupported" ? "warn" : "idle"}`}>
                {mic === "on" ? <CheckCircle2 size={16} /> : mic === "denied" || mic === "unsupported" ? <AlertTriangle size={16} /> : <Circle size={16} />}
                <span>
                  <b>Microphone</b>
                  {mic === "idle" && "Not tested yet."}
                  {mic === "asking" && "Waiting for your permission."}
                  {mic === "on" && "Working. Speak and watch the green line."}
                  {mic === "denied" && "Blocked. Allow the microphone in the address bar, then test again."}
                  {mic === "unsupported" && "This browser cannot record audio."}
                </span>
                <button
                  type="button"
                  className="ia-mic"
                  aria-pressed={mic === "on"}
                  onClick={toggleMic}
                  disabled={mic === "asking" || mic === "unsupported"}
                >
                  <Mic size={14} />
                  {mic === "on" ? "Stop test" : "Test microphone"}
                </button>
              </div>

              <div className={`ia-check ${speech === true ? "ok" : speech === false ? "warn" : "idle"}`}>
                {speech === true ? <CheckCircle2 size={16} /> : speech === false ? <AlertTriangle size={16} /> : <Circle size={16} />}
                <span>
                  <b>Voice answers</b>
                  {speech === true && "Your browser can turn speech into text."}
                  {speech === false && "This browser cannot turn speech into text. Use Chrome or Edge."}
                  {speech === null && "Checking."}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}