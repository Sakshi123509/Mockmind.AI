// "use client";
// // app/(app)/interview/[sessionId]/page.tsx
// // One-to-one live interview: AI interviewer on the left (speaks, question types out as text),
// // you on the right (camera + microphone). Answers are voice only.
// // Flow: lobby (allow camera and microphone) -> interview -> score after every answer -> report.

// import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
// import Link from "next/link";
// import { useParams, useRouter } from "next/navigation";
// import { useUser } from "@clerk/nextjs";
// import {
//   ArrowRight,
//   Camera,
//   CameraOff,
//   Check,
//   Loader2,
//   Mic,
//   MicOff,
//   RotateCcw,
//   Volume2,
//   VolumeX,
//   X,
// } from "lucide-react";

// // @ts-expect-error CSS is processed by Next.js; TypeScript has no declaration for this side-effect import.
// import "./interview-session.css";

// /* ───────── types ───────── */
// type Rubric = { technical: number; approach: number; clarity: number; relevance: number };
// type Current = {
//   id: string;
//   order: number;
//   phase: string | null;
//   topic: string | null;
//   difficulty: string | null;
//   question: string;
// };
// type Loaded = {
//   session: {
//     id: string;
//     mode: string;
//     role: string | null;
//     difficulty: string | null;
//     status: string;
//     totalQuestions: number;
//   };
//   answered: number;
//   current: Current | null;
// };
// type Result = {
//   score: number | null;
//   feedback: string | null;
//   missedPoints: string[];
//   rubric: Rubric | null;
//   expectedAnswer: string | null;
//   mustMention: string[];
//   remaining: number;
//   done: boolean;
// };
// type Step = "speaking" | "answering" | "thinking" | "feedback";
// type AvatarState = "idle" | "speaking" | "listening" | "thinking";
// type Perm = "idle" | "asking" | "granted" | "denied";

// /* minimal types for the browser speech-to-text API (TypeScript does not ship them) */
// type SRResult = { isFinal: boolean; 0: { transcript: string } };
// type SREvent = { resultIndex: number; results: { length: number; [i: number]: SRResult } };
// type SR = {
//   lang: string;
//   continuous: boolean;
//   interimResults: boolean;
//   start(): void;
//   stop(): void;
//   onresult: ((e: SREvent) => void) | null;
//   onerror: ((e: { error: string }) => void) | null;
//   onend: (() => void) | null;
// };
// const getSR = (): (new () => SR) | null => {
//   if (typeof window === "undefined") return null;
//   const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
//   return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
// };

// /* ───────── data ───────── */
// const MODE_LABEL: Record<string, string> = {
//   RESUME: "Resume interview",
//   ROLE: "Role interview",
//   DSA: "DSA interview",
//   HR: "HR interview",
// };
// const STATE_TEXT: Record<AvatarState, string> = {
//   idle: "Ready",
//   speaking: "Interviewer is speaking",
//   listening: "Your turn: speak your answer",
//   thinking: "Scoring your answer",
// };
// const RUBRIC_LABEL: Record<keyof Rubric, string> = {
//   technical: "Technical accuracy",
//   approach: "Approach",
//   clarity: "Clarity",
//   relevance: "Relevance",
// };
// const FILLERS = /\b(um+|uh+|erm+|you know|i mean|kind of|sort of)\b/gi;
// const MOUTH_X = [44, 55, 66, 77, 88, 99, 110];
// const MOUTH_H = [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.45];

// const tone = (score: number | null) => (score === null ? "low" : score >= 7 ? "good" : score >= 4 ? "ok" : "low");

// // read text aloud; onEnd runs once, whether it finished, was cancelled or was blocked by the browser
// function speak(text: string, onEnd: () => void) {
//   if (typeof window === "undefined" || !("speechSynthesis" in window)) return onEnd();
//   const synth = window.speechSynthesis;
//   synth.cancel();
//   const u = new SpeechSynthesisUtterance(text);
//   u.lang = "en-IN";
//   u.rate = 0.95;
//   const voices = synth.getVoices();
//   const v = voices.find((x) => x.lang === "en-IN") ?? voices.find((x) => x.lang.startsWith("en"));
//   if (v) u.voice = v;
//   let done = false;
//   const finish = () => {
//     if (!done) {
//       done = true;
//       onEnd();
//     }
//   };
//   u.onend = finish;
//   u.onerror = finish;
//   synth.speak(u);
// }

// // drives the --lvl CSS variable (0 to 1) on an element from the live microphone volume
// function useMicLevel(stream: MediaStream | null, target: RefObject<HTMLElement | null>) {
//   useEffect(() => {
//     if (!stream || stream.getAudioTracks().length === 0) return;
//     const AC =
//       window.AudioContext ||
//       (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
//     if (!AC) return;
//     const ctx = new AC();
//     const node = ctx.createAnalyser();
//     node.fftSize = 512;
//     const src = ctx.createMediaStreamSource(stream);
//     src.connect(node);
//     const buf = new Uint8Array(node.fftSize);
//     let raf = 0;
//     let smooth = 0;
//     const tick = () => {
//       node.getByteTimeDomainData(buf);
//       let sum = 0;
//       for (const v of buf) {
//         const d = (v - 128) / 128;
//         sum += d * d;
//       }
//       smooth = smooth * 0.7 + Math.min(1, Math.sqrt(sum / buf.length) * 5) * 0.3;
//       target.current?.style.setProperty("--lvl", smooth.toFixed(3));
//       raf = requestAnimationFrame(tick);
//     };
//     void ctx.resume().catch(() => undefined);
//     tick();
//     return () => {
//       cancelAnimationFrame(raf);
//       src.disconnect();
//       void ctx.close();
//     };
//   }, [stream, target]);
// }

// /* ───────── small components ───────── */

// // the AI interviewer: a friendly face whose mouth moves while it speaks
// function AiAvatar({ state }: { state: AvatarState }) {
//   return (
//     <div className={`se-avatar ${state}`} aria-hidden="true">
//       <span className="se-halo h1" />
//       <span className="se-halo h2" />
//       <svg className="se-face" viewBox="0 0 160 160">
//         <defs>
//           <radialGradient id="se-face-bg" cx="35%" cy="28%" r="85%">
//             <stop offset="0%" stopColor="var(--ice)" />
//             <stop offset="60%" stopColor="var(--accent)" />
//             <stop offset="100%" stopColor="var(--cyan-deep)" />
//           </radialGradient>
//         </defs>
//         <circle className="se-ring" cx="80" cy="80" r="74" />
//         <circle cx="80" cy="80" r="62" fill="url(#se-face-bg)" />
//         <ellipse className="se-eye" cx="58" cy="74" rx="7" ry="9" />
//         <ellipse className="se-eye" cx="102" cy="74" rx="7" ry="9" />
//         {MOUTH_X.map((x, i) => (
//           <rect
//             key={x}
//             className="se-m"
//             x={x}
//             y="102"
//             width="6"
//             height="26"
//             rx="3"
//             style={{ ["--i" as string]: i, ["--h" as string]: MOUTH_H[i] }}
//           />
//         ))}
//       </svg>
//     </div>
//   );
// }

// // your own camera, mirrored like a video call
// function SelfView({ stream, camOn }: { stream: MediaStream | null; camOn: boolean }) {
//   const ref = useRef<HTMLVideoElement>(null);
//   useEffect(() => {
//     const el = ref.current;
//     if (!el) return;
//     el.muted = true; // never play your own voice back
//     el.srcObject = stream;
//     if (stream) void el.play().catch(() => undefined);
//     return () => {
//       el.srcObject = null;
//     };
//   }, [stream]);
//   return <video ref={ref} className={`se-video${camOn ? "" : " off"}`} autoPlay muted playsInline />;
// }

// /* ───────── page ───────── */
// export default function InterviewSessionPage() {
//   const { sessionId } = useParams<{ sessionId: string }>();
//   const router = useRouter();
//   const { user } = useUser();

//   const [data, setData] = useState<Loaded | null>(null);
//   const [loadError, setLoadError] = useState<string | null>(null);

//   // camera, microphone and the lobby
//   const [perm, setPerm] = useState<Perm>("idle");
//   const [permMsg, setPermMsg] = useState<string | null>(null);
//   const [stream, setStream] = useState<MediaStream | null>(null);
//   const [camOn, setCamOn] = useState(true);
//   const [speechOk, setSpeechOk] = useState<boolean | null>(null);
//   const [started, setStarted] = useState(false);

//   // the interview itself
//   const [step, setStep] = useState<Step>("speaking");
//   const [typed, setTyped] = useState("");
//   const [talking, setTalking] = useState(false);
//   const [answer, setAnswer] = useState("");
//   const [result, setResult] = useState<Result | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [muted, setMuted] = useState(false);
//   const [listening, setListening] = useState(false);
//   const [confirmEnd, setConfirmEnd] = useState(false);
//   const [finishing, setFinishing] = useState(false);

//   const streamRef = useRef<MediaStream | null>(null);
//   const levelRef = useRef<HTMLDivElement>(null);
//   const recRef = useRef<SR | null>(null);
//   const wantRef = useRef(false); // true while the student wants the microphone on
//   const baseRef = useRef(""); // the answer without the live (interim) words
//   const answerStartRef = useRef(Date.now());
//   const mutedRef = useRef(false);
//   const sayTokenRef = useRef(0);
//   const typeTimerRef = useRef<number | null>(null);
//   const safetyRef = useRef<number | null>(null);
//   const introSaidRef = useRef(false);
//   const introTextRef = useRef("");

//   const current = data?.current ?? null;
//   const qid = current?.id ?? null;
//   const qtext = current?.question ?? "";
//   const firstQuestion = (data?.answered ?? 0) === 0;

//   useEffect(() => {
//     introTextRef.current = `Hello${user?.firstName ? ` ${user.firstName}` : ""}, I am your MockMind interviewer. Let's begin.`;
//   }, [user?.firstName]);

//   /* ----- load the interview (and continue where the student left off) ----- */
//   const load = useCallback(async () => {
//     try {
//       setLoadError(null);
//       const res = await fetch(`/api/interview/${sessionId}`, { method: "GET", cache: "no-store" });
//       const j = await res.json().catch(() => null);
//       if (!res.ok) return setLoadError(j?.error ?? `Request failed (${res.status})`);
//       if (!j?.session?.status) return setLoadError("Interview API did not return session data.");
//       if (j.session.status !== "IN_PROGRESS") return router.replace(`/interview/${sessionId}/report`);
//       setData(j as Loaded);
//     } catch (e) {
//       setLoadError(e instanceof Error ? e.message : "Could not load interview.");
//     }
//   }, [sessionId, router]);

//   useEffect(() => {
//     void load();
//   }, [load]);

//   useEffect(() => {
//     setSpeechOk(getSR() !== null);
//   }, []);

//   useMicLevel(stream, levelRef);

//   /* ----- camera and microphone ----- */
//   async function enableDevices() {
//     setPerm("asking");
//     setPermMsg(null);
//     if (!navigator.mediaDevices?.getUserMedia) {
//       setPerm("denied");
//       return setPermMsg("This browser cannot open the camera here. Use Chrome or Edge, on https or localhost.");
//     }
//     try {
//       const s = await navigator.mediaDevices.getUserMedia({
//         video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
//         audio: { echoCancellation: true, noiseSuppression: true },
//       });
//       streamRef.current?.getTracks().forEach((t) => t.stop());
//       streamRef.current = s;
//       setStream(s);
//       setCamOn(true);
//       setPerm("granted");
//     } catch (e) {
//       const name = (e as DOMException).name;
//       setPerm("denied");
//       setPermMsg(
//         name === "NotAllowedError"
//           ? "Camera or microphone access is blocked. Click the camera icon in the address bar, allow both, then try again."
//           : name === "NotFoundError"
//             ? "No camera or microphone was found. Connect one and try again."
//             : name === "NotReadableError"
//               ? "Your camera or microphone is being used by another app. Close it and try again."
//               : "Could not open the camera and microphone. Try again.",
//       );
//     }
//   }

//   function toggleCam() {
//     const t = streamRef.current?.getVideoTracks()[0];
//     if (!t) return;
//     t.enabled = !t.enabled;
//     setCamOn(t.enabled);
//   }

//   // leaving the page: release the camera and microphone
//   useEffect(
//     () => () => {
//       streamRef.current?.getTracks().forEach((t) => t.stop());
//     },
//     [],
//   );

//   /* ----- speech recognition (voice answers) ----- */
//   const stopListening = useCallback(() => {
//     wantRef.current = false;
//     const rec = recRef.current;
//     recRef.current = null;
//     try {
//       rec?.stop();
//     } catch {
//       /* already stopped */
//     }
//     setListening(false);
//   }, []);

//   const startListening = useCallback(() => {
//     const Ctor = getSR();
//     if (!Ctor) return;
//     stopListening();

//     const rec = new Ctor();
//     rec.lang = "en-IN";
//     rec.continuous = true;
//     rec.interimResults = true;
//     rec.onresult = (e) => {
//       let interim = "";
//       for (let i = e.resultIndex; i < e.results.length; i++) {
//         const r = e.results[i];
//         if (r.isFinal) baseRef.current = `${baseRef.current} ${r[0].transcript}`.trim();
//         else interim += r[0].transcript;
//       }
//       setAnswer(`${baseRef.current}${interim ? ` ${interim}` : ""}`.trim());
//     };
//     rec.onerror = (e) => {
//       if (e.error === "not-allowed" || e.error === "service-not-allowed") {
//         wantRef.current = false;
//         setListening(false);
//         setError("Voice recognition is blocked. Allow the microphone in the address bar and reload the page.");
//       }
//     };
//     // the browser stops listening after a pause: start again, but only the newest recognizer may restart
//     rec.onend = () => {
//       if (recRef.current !== rec) return;
//       if (!wantRef.current) return setListening(false);
//       try {
//         rec.start();
//       } catch {
//         setListening(false);
//       }
//     };

//     wantRef.current = true;
//     recRef.current = rec;
//     setError(null);
//     try {
//       rec.start();
//       setListening(true);
//     } catch {
//       wantRef.current = false;
//       recRef.current = null;
//     }
//   }, [stopListening]);

//   /* ----- the interviewer: type the text out while speaking it ----- */
//   const stopSay = useCallback(() => {
//     sayTokenRef.current += 1;
//     if (typeTimerRef.current) window.clearInterval(typeTimerRef.current);
//     if (safetyRef.current) window.clearTimeout(safetyRef.current);
//     typeTimerRef.current = null;
//     safetyRef.current = null;
//     window.speechSynthesis?.cancel();
//     setTalking(false);
//   }, []);

//   // resolves true when the line finished, false when something else interrupted it
//   const say = useCallback(
//     (text: string): Promise<boolean> => {
//       stopSay();
//       const token = sayTokenRef.current;
//       const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//       const speakOn = !mutedRef.current && "speechSynthesis" in window;
//       const perChar = reduce ? 0 : speakOn ? 50 : 24;
//       setTalking(true);

//       return new Promise<boolean>((resolve) => {
//         let finished = false;
//         const finish = () => {
//           if (finished) return;
//           finished = true;
//           const ok = token === sayTokenRef.current;
//           if (ok) {
//             if (typeTimerRef.current) window.clearInterval(typeTimerRef.current);
//             if (safetyRef.current) window.clearTimeout(safetyRef.current);
//             typeTimerRef.current = null;
//             safetyRef.current = null;
//             setTyped(text);
//             setTalking(false);
//           }
//           resolve(ok);
//         };

//         if (perChar === 0) {
//           setTyped(text);
//         } else {
//           setTyped("");
//           let i = 0;
//           typeTimerRef.current = window.setInterval(() => {
//             if (token !== sayTokenRef.current) return;
//             i += 1;
//             setTyped(text.slice(0, i));
//             if (i >= text.length && typeTimerRef.current) {
//               window.clearInterval(typeTimerRef.current);
//               typeTimerRef.current = null;
//             }
//           }, perChar);
//         }

//         if (speakOn) {
//           speak(text, finish);
//           safetyRef.current = window.setTimeout(finish, Math.max(6000, text.length * 150)); // never get stuck
//         } else {
//           safetyRef.current = window.setTimeout(finish, perChar ? text.length * perChar + 500 : 300);
//         }
//       });
//     },
//     [stopSay],
//   );

//   const goAnswer = useCallback(() => {
//     answerStartRef.current = Date.now();
//     setStep("answering");
//     startListening(); // hands-free: the microphone opens as soon as the interviewer finishes
//   }, [startListening]);

//   const runQuestion = useCallback(
//     async (question: string, intro: string | null) => {
//       stopListening();
//       setStep("speaking");
//       setAnswer("");
//       setResult(null);
//       setError(null);
//       baseRef.current = "";
//       if (intro) {
//         introSaidRef.current = true;
//         if (!(await say(intro))) return;
//       }
//       if (!(await say(question))) return;
//       goAnswer();
//     },
//     [say, goAnswer, stopListening],
//   );

//   // every new question: the interviewer asks it (after the first greeting)
//   useEffect(() => {
//     if (!started || !qid || !qtext) return;
//     void runQuestion(qtext, firstQuestion && !introSaidRef.current ? introTextRef.current : null);
//     return () => {
//       stopSay();
//       stopListening();
//     };
//   }, [started, qid, qtext, firstQuestion, runQuestion, stopSay, stopListening]);

//   // leaving the page: stop the voice
//   useEffect(
//     () => () => {
//       stopSay();
//       stopListening();
//     },
//     [stopSay, stopListening],
//   );

//   /* ----- actions ----- */
//   function startInterview() {
//     setStarted(true); // this click lets the browser play the interviewer's voice
//   }

//   function toggleMute() {
//     mutedRef.current = !mutedRef.current;
//     setMuted(mutedRef.current);
//     if (mutedRef.current) window.speechSynthesis?.cancel();
//   }

//   function repeatQuestion() {
//     stopListening();
//     setStep("speaking");
//     void say(qtext).then((ok) => ok && goAnswer());
//   }

//   function skipSpeaking() {
//     stopSay();
//     setTyped(qtext);
//     goAnswer();
//   }

//   function redoAnswer() {
//     baseRef.current = "";
//     setAnswer("");
//     answerStartRef.current = Date.now();
//     startListening();
//   }

//   async function submit() {
//     const text = answer.trim();
//     if (!qid || !text) return;
//     stopListening();
//     stopSay();
//     setStep("thinking");
//     setError(null);

//     const durationSec = Math.max(1, Math.round((Date.now() - answerStartRef.current) / 1000));
//     const words = text.split(/\s+/).filter(Boolean).length;

//     try {
//       const res = await fetch("/api/interview/answer", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           sessionId,
//           questionId: qid,
//           answer: text,
//           inputMode: "voice",
//           timeTakenSec: durationSec,
//           voiceMetrics: {
//             words,
//             durationSec,
//             wpm: Math.round(words / (durationSec / 60)),
//             fillerCount: (text.match(FILLERS) ?? []).length,
//           },
//         }),
//       });
//       const j = await res.json().catch(() => ({}));
//       if (!res.ok) throw new Error(j.error ?? "Could not score your answer. Try again.");
//       setResult(j as Result);
//       setStep("feedback");
//       if ((j as Result).feedback) void say((j as Result).feedback as string); // the interviewer reacts out loud
//     } catch (e) {
//       setError((e as Error).message);
//       setStep("answering"); // the answer is still captured, so the student can send it again
//       startListening();
//     }
//   }

//   async function finish() {
//     setFinishing(true);
//     setError(null);
//     stopListening();
//     stopSay();
//     try {
//       const res = await fetch("/api/interview/finish", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ sessionId }),
//       });
//       const j = await res.json().catch(() => ({}));
//       if (!res.ok) throw new Error(j.error ?? "Could not finish the interview. Try again.");
//       router.push(`/interview/${sessionId}/report`);
//     } catch (e) {
//       setError((e as Error).message);
//       setFinishing(false);
//       setConfirmEnd(false);
//     }
//   }

//   /* ----- screens ----- */
//   if (loadError) {
//     return (
//       <main className="container-x se-page">
//         <div className="se-done">
//           <h1 className="display">We could not open this interview</h1>
//           <p>{loadError}</p>
//           <Link href="/interview" className="se-next">
//             Back to interviews
//           </Link>
//         </div>
//       </main>
//     );
//   }

//   if (!data) {
//     return (
//       <main className="container-x se-page">
//         <div className="se-skel" style={{ height: 64 }} />
//         <div className="se-stagegrid">
//           <div className="se-skel" style={{ height: 420 }} />
//           <div className="se-skel" style={{ height: 420 }} />
//         </div>
//       </main>
//     );
//   }

//   const { session } = data;
//   const total = session.totalQuestions;
//   const answeredCount = data.answered + (step === "feedback" ? 1 : 0);
//   const words = answer.trim().split(/\s+/).filter(Boolean).length;
//   const avatarState: AvatarState = talking
//     ? "speaking"
//     : step === "answering"
//       ? "listening"
//       : step === "thinking"
//         ? "thinking"
//         : "idle";
//   const firstName = user?.firstName ?? "You";

//   // every question was answered but the interview was not finished yet
//   if (!current) {
//     return (
//       <main className="container-x se-page">
//         <div className="se-done">
//           <h1 className="display">You answered every question</h1>
//           <p>Finish the interview to see your scored report.</p>
//           <button type="button" className="se-next" onClick={finish} disabled={finishing}>
//             {finishing && <Loader2 size={18} className="se-spin" />}
//             Finish and see report
//           </button>
//           {error && (
//             <p className="se-error" role="alert">
//               {error}
//             </p>
//           )}
//         </div>
//       </main>
//     );
//   }

//   const camReady = perm === "granted" && (stream?.getVideoTracks().length ?? 0) > 0;
//   const micReady = perm === "granted" && (stream?.getAudioTracks().length ?? 0) > 0;
//   const canStart = camReady && micReady && speechOk === true;

//   const metaChips = (
//     <div className="se-meta">
//       <span className="se-chip">{MODE_LABEL[session.mode] ?? session.mode}</span>
//       {session.role && <span className="se-chip alt">{session.role}</span>}
//       {session.difficulty && <span className="se-chip alt">{session.difficulty.toLowerCase()}</span>}
//     </div>
//   );

//   /* ───────── lobby: allow camera and microphone, then start ───────── */
//   if (!started) {
//     return (
//       <main className="container-x se-page">
//         <header className="se-top">
//           {metaChips}
//           <span className="se-progress">
//             <span>{total} questions about your resume</span>
//           </span>
//           <Link href="/interview" className="se-end">
//             Leave
//           </Link>
//         </header>

//         <div className="se-stagegrid">
//           <section className="se-tile ai" aria-label="Interviewer">
//             <div className="se-tile-bar">
//               <span className="se-name">MockMind Interviewer</span>
//               <span className="se-state">Waiting for you</span>
//             </div>
//             <AiAvatar state="idle" />
//             <div className="se-caption">
//               <p className="se-question">
//                 {`Hi${user?.firstName ? ` ${user.firstName}` : ""}! I will ask you ${total} questions based on your resume, one at a time. Answer out loud, like a real interview. First, allow your camera and microphone.`}
//               </p>
//             </div>
//           </section>

//           <section className="se-tile you" ref={levelRef} aria-label="Your camera">
//             {camReady ? (
//               <>
//                 <SelfView stream={stream} camOn={camOn} />
//                 <div className="se-overlay-top">
//                   <span className="se-badge">{firstName}</span>
//                   <button
//                     type="button"
//                     className="se-icon-btn"
//                     onClick={toggleCam}
//                     aria-pressed={!camOn}
//                     aria-label={camOn ? "Turn the camera off" : "Turn the camera on"}
//                   >
//                     {camOn ? <Camera size={16} /> : <CameraOff size={16} />}
//                   </button>
//                 </div>
//                 {!camOn && (
//                   <div className="se-camoff">
//                     <CameraOff size={28} />
//                     <span>Camera is off</span>
//                   </div>
//                 )}
//                 <div className="se-meter-wrap">
//                   <Mic size={16} aria-hidden="true" />
//                   <div className="se-meter" aria-hidden="true">
//                     <i />
//                     <i />
//                     <i />
//                     <i />
//                     <i />
//                     <i />
//                   </div>
//                   <span>Say something to test your microphone</span>
//                 </div>
//               </>
//             ) : (
//               <div className="se-perm">
//                 <Camera size={34} aria-hidden="true" />
//                 <h2 className="display">Allow camera and microphone</h2>
//                 <p>
//                   You will see yourself on screen like a video call. Your video stays on your device and is not
//                   recorded or uploaded.
//                 </p>
//                 <button type="button" className="se-allow" onClick={enableDevices} disabled={perm === "asking"}>
//                   {perm === "asking" ? <Loader2 size={18} className="se-spin" /> : <Camera size={18} />}
//                   {perm === "denied" ? "Try again" : "Allow camera and microphone"}
//                 </button>
//                 {permMsg && (
//                   <p className="se-error" role="alert">
//                     {permMsg}
//                   </p>
//                 )}
//               </div>
//             )}
//           </section>
//         </div>

//         <section className="se-lobby-foot">
//           <ul className="se-checks" aria-label="Setup checklist">
//             <li className={camReady ? "ok" : ""}>
//               {camReady ? <Check size={16} /> : <X size={16} />} Camera {camReady ? "is on" : "needs access"}
//             </li>
//             <li className={micReady ? "ok" : ""}>
//               {micReady ? <Check size={16} /> : <X size={16} />} Microphone {micReady ? "is on" : "needs access"}
//             </li>
//             <li className={speechOk ? "ok" : speechOk === false ? "bad" : ""}>
//               {speechOk ? <Check size={16} /> : <X size={16} />}{" "}
//               {speechOk === false ? "Voice answers need Chrome or Edge" : "Voice recognition is available"}
//             </li>
//           </ul>
//           <p className="se-hint-line">
//             Tip: sit in a quiet place, look at the camera, and speak at a steady pace. Press Done answering when you
//             finish each answer.
//           </p>
//           <button type="button" className="se-start" onClick={startInterview} disabled={!canStart}>
//             Start interview <ArrowRight size={18} />
//           </button>
//         </section>
//       </main>
//     );
//   }

//   /* ───────── the live interview ───────── */
//   return (
//     <main className="container-x se-page">
//       <header className="se-top">
//         {metaChips}
//         <div className="se-progress" aria-label={`Question ${current.order} of ${total}`}>
//           <span>
//             Question {current.order} of {total}
//           </span>
//           <div
//             className="se-bar"
//             role="progressbar"
//             aria-valuemin={0}
//             aria-valuemax={total}
//             aria-valuenow={answeredCount}
//           >
//             <span style={{ width: `${(answeredCount / total) * 100}%` }} />
//           </div>
//         </div>
//         <button type="button" className="se-end" onClick={() => setConfirmEnd(true)} disabled={finishing}>
//           End interview
//         </button>
//       </header>

//       {confirmEnd && (
//         <div className="se-confirm" role="alertdialog" aria-label="End the interview">
//           <p>
//             End the interview now? Only the {answeredCount} question{answeredCount === 1 ? "" : "s"} you answered will
//             be scored.
//           </p>
//           <div>
//             <button type="button" className="se-end danger" onClick={finish} disabled={finishing}>
//               {finishing ? "Ending..." : "Yes, end and see report"}
//             </button>
//             <button type="button" className="se-end" onClick={() => setConfirmEnd(false)}>
//               Keep going
//             </button>
//           </div>
//         </div>
//       )}

//       <div className="se-stagegrid">
//         {/* ───────── left: the AI interviewer ───────── */}
//         <section className="se-tile ai" aria-label="Interviewer">
//           <div className="se-tile-bar">
//             <div>
//               <span className="se-name">MockMind Interviewer</span>
//               <span className={`se-state ${avatarState}`}>{STATE_TEXT[avatarState]}</span>
//             </div>
//             <div className="se-tools">
//               <button
//                 type="button"
//                 className="se-icon-btn"
//                 onClick={repeatQuestion}
//                 disabled={step === "thinking" || step === "feedback"}
//                 aria-label="Hear the question again"
//                 title="Hear the question again"
//               >
//                 <RotateCcw size={16} />
//               </button>
//               <button
//                 type="button"
//                 className="se-icon-btn"
//                 onClick={toggleMute}
//                 aria-pressed={muted}
//                 aria-label={muted ? "Turn the interviewer voice on" : "Mute the interviewer voice"}
//                 title={muted ? "Voice is off" : "Voice is on"}
//               >
//                 {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
//               </button>
//             </div>
//           </div>

//           <AiAvatar state={avatarState} />

//           <div className="se-caption">
//             <div className="se-tags">
//               {current.phase && <span className="se-tag">{current.phase}</span>}
//               {current.topic && <span className="se-tag">{current.topic}</span>}
//             </div>
//             <p className="se-question" aria-hidden="true">
//               {typed}
//               {talking && <span className="se-caret" />}
//             </p>
//             <span className="se-sr" aria-live="polite">
//               {typed}
//             </span>
//           </div>
//         </section>

//         {/* ───────── right: you, on camera ───────── */}
//         <section className="se-tile you" ref={levelRef} data-live={listening} aria-label="Your camera">
//           <SelfView stream={stream} camOn={camOn} />
//           {!camOn && (
//             <div className="se-camoff">
//               <CameraOff size={28} />
//               <span>Camera is off</span>
//             </div>
//           )}

//           <div className="se-overlay-top">
//             <span className="se-badge">
//               {firstName}
//               {listening && <span className="se-rec-dot" aria-label="Listening" />}
//             </span>
//             <button
//               type="button"
//               className="se-icon-btn"
//               onClick={toggleCam}
//               aria-pressed={!camOn}
//               aria-label={camOn ? "Turn the camera off" : "Turn the camera on"}
//             >
//               {camOn ? <Camera size={16} /> : <CameraOff size={16} />}
//             </button>
//           </div>

//           {step === "answering" && (
//             <div className="se-captions" aria-live="polite">
//               {answer ? (
//                 <p>{answer.slice(-220)}</p>
//               ) : (
//                 <p className="se-waiting">
//                   {listening ? "Listening... start speaking" : "Microphone is paused"}
//                   <span className="se-meter" aria-hidden="true">
//                     <i />
//                     <i />
//                     <i />
//                     <i />
//                     <i />
//                     <i />
//                   </span>
//                 </p>
//               )}
//             </div>
//           )}
//         </section>
//       </div>

//       {/* ───────── controls and your score ───────── */}
//       <section className="se-panel" aria-label="Your answer">
//         {step === "speaking" && (
//           <div className="se-hint">
//             <p>Listen to the question. Your microphone opens when the interviewer finishes.</p>
//             <button type="button" className="se-skip" onClick={skipSpeaking}>
//               Skip to my answer <ArrowRight size={14} />
//             </button>
//           </div>
//         )}

//         {step === "answering" && (
//           <div className="se-listen">
//             <div className="se-listen-top">
//               <span className={`se-rec${listening ? " on" : ""}`}>{listening ? "Listening" : "Microphone paused"}</span>
//               <span className="se-count">{words} words</span>
//             </div>
//             <p className="se-hint-line">
//               Speak your answer out loud. Your words appear on your video. Press Done answering when you finish.
//             </p>
//             <div className="se-row">
//               <button
//                 type="button"
//                 className={`se-mic${listening ? " on" : ""}`}
//                 aria-pressed={listening}
//                 onClick={listening ? stopListening : startListening}
//               >
//                 {listening ? <MicOff size={16} /> : <Mic size={16} />}
//                 {listening ? "Pause microphone" : "Resume microphone"}
//               </button>
//               <button type="button" className="se-ghost" onClick={redoAnswer} disabled={!answer}>
//                 <RotateCcw size={16} /> Redo answer
//               </button>
//               <button type="button" className="se-ghost" onClick={repeatQuestion}>
//                 <Volume2 size={16} /> Repeat question
//               </button>
//               <button type="button" className="se-submit" onClick={submit} disabled={!answer.trim()}>
//                 Done answering <ArrowRight size={16} />
//               </button>
//             </div>
//             {error && (
//               <p className="se-error" role="alert">
//                 {error}
//               </p>
//             )}
//           </div>
//         )}

//         {step === "thinking" && (
//           <div className="se-thinking" role="status">
//             <Loader2 size={22} className="se-spin" />
//             <p>Scoring your answer. This takes a few seconds.</p>
//           </div>
//         )}

//         {step === "feedback" && result && (
//           <div className="se-result">
//             <div className="se-result-main">
//               <p className="se-qrecap">
//                 Q{current.order}: {qtext}
//               </p>
//               <div className="se-score" data-tone={tone(result.score)}>
//                 <b>{result.score ?? 0}</b>
//                 <span>/10</span>
//               </div>
//               {result.feedback && <p className="se-feedback">{result.feedback}</p>}
//               {result.rubric && (
//                 <div className="se-rbs">
//                   {(Object.keys(RUBRIC_LABEL) as (keyof Rubric)[]).map((k) => (
//                     <div key={k} className="se-rb">
//                       <span>{RUBRIC_LABEL[k]}</span>
//                       <div className="se-track">
//                         <span style={{ width: `${(result.rubric?.[k] ?? 0) * 10}%` }} />
//                       </div>
//                       <b>{result.rubric?.[k] ?? 0}</b>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>

//             <div className="se-result-side">
//               {result.missedPoints.length > 0 && (
//                 <div>
//                   <h3 className="se-sub">What you can add</h3>
//                   <ul className="se-list">
//                     {result.missedPoints.map((p) => (
//                       <li key={p}>{p}</li>
//                     ))}
//                   </ul>
//                 </div>
//               )}
//               {result.expectedAnswer && (
//                 <details className="se-details">
//                   <summary>See a model answer</summary>
//                   <p>{result.expectedAnswer}</p>
//                 </details>
//               )}
//               <button
//                 type="button"
//                 className="se-next"
//                 onClick={result.done ? finish : () => void load()}
//                 disabled={finishing}
//               >
//                 {finishing && <Loader2 size={18} className="se-spin" />}
//                 {result.done ? "Finish and see report" : "Next question"}
//                 {!finishing && <ArrowRight size={18} />}
//               </button>
//               {error && (
//                 <p className="se-error" role="alert">
//                   {error}
//                 </p>
//               )}
//             </div>
//           </div>
//         )}
//       </section>
//     </main>
//   );
// }

"use client";
// app/(app)/interview/[sessionId]/page.tsx
// One-to-one live interview: AI interviewer on the left (speaks, the question appears word by word),
// you on the right (camera + microphone). Answers are voice only. You can skip a question.
// Flow: lobby (allow camera and microphone, pick a voice) -> interview -> score after every answer -> report.

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import {
  ArrowRight,
  Camera,
  CameraOff,
  Check,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import CountUp from "@/components/interview/countUp";
import { englishVoices, hasSpeech, loadVoices, pickVoice, speak, type Speaking } from "@/lib/interview/speech";

// @ts-expect-error CSS is processed by Next.js; TypeScript has no declaration for this side-effect import.
import "./interview-session.css";

/* ───────── types ───────── */
type Rubric = { technical: number; approach: number; clarity: number; relevance: number };
type Current = {
  id: string;
  order: number;
  phase: string | null;
  topic: string | null;
  difficulty: string | null;
  question: string;
};
type Loaded = {
  session: {
    id: string;
    mode: string;
    role: string | null;
    difficulty: string | null;
    status: string;
    totalQuestions: number;
  };
  answered: number;
  current: Current | null;
};
type Result = {
  score: number | null;
  feedback: string | null;
  missedPoints: string[];
  rubric: Rubric | null;
  expectedAnswer: string | null;
  mustMention: string[];
  remaining: number;
  done: boolean;
  skipped?: boolean;
};
type Step = "speaking" | "answering" | "thinking" | "feedback";
type AvatarState = "idle" | "speaking" | "listening" | "thinking";
type Perm = "idle" | "asking" | "granted" | "denied";

/* minimal types for the browser speech-to-text API (TypeScript does not ship them) */
type SRResult = { isFinal: boolean; 0: { transcript: string } };
type SREvent = { resultIndex: number; results: { length: number; [i: number]: SRResult } };
type SR = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
const getSR = (): (new () => SR) | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

/* ───────── data ───────── */
const MODE_LABEL: Record<string, string> = {
  RESUME: "Resume interview",
  ROLE: "Role interview",
  CS: "CS fundamentals",
  DSA: "DSA interview",
  HR: "HR interview",
};
const STATE_TEXT: Record<AvatarState, string> = {
  idle: "Ready",
  speaking: "Interviewer is speaking",
  listening: "Your turn: speak your answer",
  thinking: "Scoring your answer",
};
const RUBRIC_LABEL: Record<keyof Rubric, string> = {
  technical: "Technical accuracy",
  approach: "Approach",
  clarity: "Clarity",
  relevance: "Relevance",
};
const LEADS = ["Thank you.", "Alright.", "Okay, next question.", "Good. Moving on."];
const FILLERS = /\b(um+|uh+|erm+|you know|i mean|kind of|sort of)\b/gi;
const MOUTH_X = [44, 55, 66, 77, 88, 99, 110];
const MOUTH_H = [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.45];
const VOICE_KEY = "mm-voice";

const tone = (score: number | null) => (score === null ? "low" : score >= 7 ? "good" : score >= 4 ? "ok" : "low");
const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

// drives the --lvl CSS variable (0 to 1) on an element from the live microphone volume
function useMicLevel(stream: MediaStream | null, target: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!stream || stream.getAudioTracks().length === 0) return;
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const node = ctx.createAnalyser();
    node.fftSize = 512;
    const src = ctx.createMediaStreamSource(stream);
    src.connect(node);
    const buf = new Uint8Array(node.fftSize);
    let raf = 0;
    let smooth = 0;
    const tick = () => {
      node.getByteTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) {
        const d = (v - 128) / 128;
        sum += d * d;
      }
      smooth = smooth * 0.7 + Math.min(1, Math.sqrt(sum / buf.length) * 5) * 0.3;
      target.current?.style.setProperty("--lvl", smooth.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    void ctx.resume().catch(() => undefined);
    tick();
    return () => {
      cancelAnimationFrame(raf);
      src.disconnect();
      void ctx.close();
    };
  }, [stream, target]);
}

/* ───────── small components ───────── */

// the AI interviewer: a friendly face whose mouth moves while it speaks
function AiAvatar({ state }: { state: AvatarState }) {
  return (
    <div className={`se-avatar ${state}`} aria-hidden="true">
      <span className="se-halo h1" />
      <span className="se-halo h2" />
      <svg className="se-face" viewBox="0 0 160 160">
        <defs>
          <radialGradient id="se-face-bg" cx="35%" cy="28%" r="85%">
            <stop offset="0%" stopColor="var(--ice)" />
            <stop offset="60%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--cyan-deep)" />
          </radialGradient>
        </defs>
        <circle className="se-ring" cx="80" cy="80" r="74" />
        <circle cx="80" cy="80" r="62" fill="url(#se-face-bg)" />
        <ellipse className="se-eye" cx="58" cy="74" rx="7" ry="9" />
        <ellipse className="se-eye" cx="102" cy="74" rx="7" ry="9" />
        {MOUTH_X.map((x, i) => (
          <rect
            key={x}
            className="se-m"
            x={x}
            y="102"
            width="6"
            height="26"
            rx="3"
            style={{ ["--i" as string]: i, ["--h" as string]: MOUTH_H[i] }}
          />
        ))}
      </svg>
    </div>
  );
}

// your own camera, mirrored like a video call
function SelfView({ stream, camOn }: { stream: MediaStream | null; camOn: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = true; // never play your own voice back
    el.srcObject = stream;
    if (stream) void el.play().catch(() => undefined);
    return () => {
      el.srcObject = null;
    };
  }, [stream]);
  return <video ref={ref} className={`se-video${camOn ? "" : " off"}`} autoPlay muted playsInline />;
}

const MicMeter = () => (
  <span className="se-meter" aria-hidden="true">
    <i />
    <i />
    <i />
    <i />
    <i />
    <i />
  </span>
);

/* ───────── page ───────── */
export default function InterviewSessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  const { user } = useUser();

  const [data, setData] = useState<Loaded | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // camera, microphone and the lobby
  const [perm, setPerm] = useState<Perm>("idle");
  const [permMsg, setPermMsg] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null); // camera (and the mic, in the lobby only)
  const [micStream, setMicStream] = useState<MediaStream | null>(null); // the mic, only while you are answering
  const [camOn, setCamOn] = useState(true);
  const [speechOk, setSpeechOk] = useState<boolean | null>(null);
  const [started, setStarted] = useState(false);

  // the interviewer's voice
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState("");

  // the interview itself
  const [step, setStep] = useState<Step>("speaking");
  const [sayWords, setSayWords] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(0);
  const [talking, setTalking] = useState(false);
  const [answer, setAnswer] = useState("");
  const [liveBase, setLiveBase] = useState("");
  const [liveInterim, setLiveInterim] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [listening, setListening] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [finishing, setFinishing] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const levelRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<SR | null>(null);
  const wantRef = useRef(false); // true while the student wants the microphone on
  const baseRef = useRef(""); // the final (confirmed) words of the answer
  const answerStartRef = useRef(Date.now());
  const mutedRef = useRef(false);
  const sayTokenRef = useRef(0); // changes whenever the interviewer is interrupted
  const runTokenRef = useRef(0); // changes whenever the question changes
  const speakRef = useRef<Speaking | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const safetyRef = useRef<number | null>(null);
  const introSaidRef = useRef(false);
  const introTextRef = useRef("");
  const nextLeadRef = useRef<string | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const voiceRef = useRef("");

  const current = data?.current ?? null;
  const qid = current?.id ?? null;
  const qtext = current?.question ?? "";
  const order = current?.order ?? 0;
  const firstQuestion = (data?.answered ?? 0) === 0;

  useEffect(() => {
    introTextRef.current = `Hello${user?.firstName ? ` ${user.firstName}` : ""}, I am your MockMind interviewer. Let's begin.`;
  }, [user?.firstName]);

  /* ----- load the interview (and continue where the student left off) ----- */
  const load = useCallback(async () => {
    try {
      setLoadError(null);
      const res = await fetch(`/api/interview/${sessionId}`, { method: "GET", cache: "no-store" });
      const j = await res.json().catch(() => null);
      if (!res.ok) return setLoadError(j?.error ?? `Request failed (${res.status})`);
      if (!j?.session?.status) return setLoadError("Interview API did not return session data.");
      if (j.session.status !== "IN_PROGRESS") return router.replace(`/interview/${sessionId}/report`);
      setData(j as Loaded);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Could not load interview.");
    }
  }, [sessionId, router]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setSpeechOk(getSR() !== null);
  }, []);

  /* ----- the interviewer's voice: load the voices and remember the student's choice ----- */
  useEffect(() => {
    if (!hasSpeech()) return;
    let alive = true;
    void loadVoices().then((list) => {
      if (!alive) return;
      const en = englishVoices(list);
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(VOICE_KEY);
      } catch {
        /* storage blocked */
      }
      setVoices(en);
      setVoiceURI(saved && en.some((v) => v.voiceURI === saved) ? saved : (en[0]?.voiceURI ?? ""));
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    voicesRef.current = voices;
    voiceRef.current = voiceURI;
  }, [voices, voiceURI]);

  /* ----- camera and microphone ----- */
  async function enableDevices() {
    setPerm("asking");
    setPermMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setPerm("denied");
      return setPermMsg("This browser cannot open the camera here. Use Chrome or Edge, on https or localhost.");
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = s;
      setStream(s);
      setCamOn(true);
      setPerm("granted");
    } catch (e) {
      const name = (e as DOMException).name;
      setPerm("denied");
      setPermMsg(
        name === "NotAllowedError"
          ? "Camera or microphone access is blocked. Click the camera icon in the address bar, allow both, then try again."
          : name === "NotFoundError"
            ? "No camera or microphone was found. Connect one and try again."
            : name === "NotReadableError"
              ? "Your camera or microphone is being used by another app. Close it and try again."
              : "Could not open the camera and microphone. Try again.",
      );
    }
  }

  function toggleCam() {
    const t = streamRef.current?.getVideoTracks()[0];
    if (!t) return;
    t.enabled = !t.enabled;
    setCamOn(t.enabled);
  }

  // the microphone is open ONLY while you answer. An open microphone makes some computers
  // (especially Bluetooth headsets) lower the sound quality of everything they play.
  useEffect(() => {
    if (!started || !listening) return;
    const md = navigator.mediaDevices;
    if (!md?.getUserMedia) return;
    let cancelled = false;
    let s: MediaStream | null = null;
    md.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      .then((st) => {
        if (cancelled) st.getTracks().forEach((t) => t.stop());
        else {
          s = st;
          setMicStream(st);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      s?.getTracks().forEach((t) => t.stop());
      setMicStream(null);
    };
  }, [started, listening]);

  useMicLevel(started ? micStream : stream, levelRef);

  // leaving the page: release the camera and microphone
  useEffect(
    () => () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  /* ----- speech recognition (voice answers) ----- */
  const stopListening = useCallback(() => {
    wantRef.current = false;
    const rec = recRef.current;
    recRef.current = null;
    try {
      rec?.stop();
    } catch {
      /* already stopped */
    }
    setListening(false);
  }, []);

  const startListening = useCallback(() => {
    const Ctor = getSR();
    if (!Ctor) return;
    stopListening();

    const rec = new Ctor();
    rec.lang = "en-IN";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) baseRef.current = `${baseRef.current} ${r[0].transcript}`.trim();
        else interim += r[0].transcript;
      }
      setLiveBase(baseRef.current);
      setLiveInterim(interim.trim());
      setAnswer(`${baseRef.current}${interim ? ` ${interim}` : ""}`.trim());
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        wantRef.current = false;
        setListening(false);
        setError("Voice recognition is blocked. Allow the microphone in the address bar and reload the page.");
      }
    };
    // the browser stops listening after a pause: start again, but only the newest recognizer may restart
    rec.onend = () => {
      if (recRef.current !== rec) return;
      if (!wantRef.current) return setListening(false);
      try {
        rec.start();
      } catch {
        setListening(false);
      }
    };

    wantRef.current = true;
    recRef.current = rec;
    setError(null);
    try {
      rec.start();
      setListening(true);
    } catch {
      wantRef.current = false;
      recRef.current = null;
    }
  }, [stopListening]);

  /* ----- the interviewer: the text appears word by word while the voice speaks it ----- */
  const stopSay = useCallback(() => {
    sayTokenRef.current += 1;
    speakRef.current?.cancel();
    speakRef.current = null;
    if (revealTimerRef.current) window.clearInterval(revealTimerRef.current);
    if (safetyRef.current) window.clearTimeout(safetyRef.current);
    revealTimerRef.current = null;
    safetyRef.current = null;
    if (hasSpeech()) window.speechSynthesis.cancel();
    setTalking(false);
  }, []);

  // resolves true when the line finished, false when something else interrupted it
  const say = useCallback(
    (text: string): Promise<boolean> => {
      stopSay();
      const token = sayTokenRef.current;
      const words = text.split(/\s+/).filter(Boolean);
      const starts: number[] = []; // where each word starts in the text
      let pos = 0;
      for (const w of words) {
        const i = text.indexOf(w, pos);
        starts.push(i);
        pos = i + w.length;
      }

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const speakOn = !mutedRef.current && hasSpeech();
      setSayWords(words);
      setRevealed(reduce ? words.length : 0);
      setTalking(true);

      // a timer reveals the words; if the voice reports where it is, the voice takes over
      let voiceDrives = false;
      if (!reduce) {
        let n = 0;
        revealTimerRef.current = window.setInterval(
          () => {
            if (token !== sayTokenRef.current || voiceDrives) return;
            n += 1;
            setRevealed((r) => Math.max(r, Math.min(words.length, n)));
            if (n >= words.length && revealTimerRef.current) {
              window.clearInterval(revealTimerRef.current);
              revealTimerRef.current = null;
            }
          },
          speakOn ? 340 : 190,
        );
      }

      if (!speakOn) {
        return new Promise<boolean>((resolve) => {
          safetyRef.current = window.setTimeout(
            () => {
              if (token !== sayTokenRef.current) return resolve(false);
              setRevealed(words.length);
              setTalking(false);
              resolve(true);
            },
            reduce ? 300 : words.length * 190 + 400,
          );
        });
      }

      const handle = speak(text, {
        voice: pickVoice(voicesRef.current, voiceRef.current),
        onChar: (idx) => {
          voiceDrives = true;
          let c = 0;
          while (c < starts.length && starts[c] <= idx) c += 1;
          setRevealed((r) => Math.max(r, c));
        },
      });
      speakRef.current = handle;
      return handle.done.then((ok) => {
        if (token !== sayTokenRef.current) return false;
        if (revealTimerRef.current) window.clearInterval(revealTimerRef.current);
        revealTimerRef.current = null;
        setRevealed(words.length);
        setTalking(false);
        return ok;
      });
    },
    [stopSay],
  );

  const goAnswer = useCallback(() => {
    answerStartRef.current = Date.now();
    setStep("answering");
    startListening(); // hands-free: the microphone opens as soon as the interviewer finishes
  }, [startListening]);

  const runQuestion = useCallback(
    async (question: string, opts: { intro: string | null; lead: string | null }) => {
      const run = runTokenRef.current;
      stopListening();
      setStep("speaking");
      setAnswer("");
      setLiveBase("");
      setLiveInterim("");
      setResult(null);
      setError(null);
      baseRef.current = "";

      await sleep(600); // let the microphone close first, so the voice starts clean
      if (run !== runTokenRef.current) return;

      if (opts.intro) {
        introSaidRef.current = true;
        if (!(await say(opts.intro))) return;
      }
      if (!(await say(opts.lead ? `${opts.lead} ${question}` : question))) return;
      if (run !== runTokenRef.current) return;
      goAnswer();
    },
    [say, goAnswer, stopListening],
  );

  // every new question: the interviewer asks it (with a greeting before the first one)
  useEffect(() => {
    if (!started || !qid || !qtext) return;
    const lead = nextLeadRef.current ?? (firstQuestion ? null : LEADS[order % LEADS.length]);
    nextLeadRef.current = null;
    const intro = firstQuestion && !introSaidRef.current ? introTextRef.current : null;
    void runQuestion(qtext, { intro, lead });
    return () => {
      runTokenRef.current += 1;
      stopSay();
      stopListening();
    };
  }, [started, qid, qtext, order, firstQuestion, runQuestion, stopSay, stopListening]);

  // leaving the page: stop the voice
  useEffect(
    () => () => {
      stopSay();
      stopListening();
    },
    [stopSay, stopListening],
  );

  /* ----- actions ----- */
  function chooseVoice(uri: string) {
    setVoiceURI(uri);
    voiceRef.current = uri;
    try {
      localStorage.setItem(VOICE_KEY, uri);
    } catch {
      /* storage blocked */
    }
  }

  function testVoice() {
    void say("Hello, I will be your interviewer today. Can you hear me clearly?");
  }

  function startInterview() {
    stopSay();
    // keep only the camera: the microphone opens again later, only while you answer
    const s = streamRef.current;
    if (s) {
      const camOnly = new MediaStream(s.getVideoTracks());
      s.getAudioTracks().forEach((t) => t.stop());
      streamRef.current = camOnly;
      setStream(camOnly);
    }
    setStarted(true); // this click is what lets the browser play the interviewer's voice
  }

  function toggleMute() {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
    if (mutedRef.current) {
      speakRef.current?.cancel();
      if (hasSpeech()) window.speechSynthesis.cancel();
    }
  }

  function repeatQuestion() {
    stopListening();
    setStep("speaking");
    void say(qtext).then((ok) => ok && goAnswer());
  }

  function skipSpeaking() {
    stopSay();
    setSayWords(qtext.split(/\s+/).filter(Boolean));
    setRevealed(Number.MAX_SAFE_INTEGER);
    goAnswer();
  }

  function redoAnswer() {
    baseRef.current = "";
    setAnswer("");
    setLiveBase("");
    setLiveInterim("");
    answerStartRef.current = Date.now();
    startListening();
  }

  async function submit() {
    const text = answer.trim();
    if (!qid || !text) return;
    stopListening();
    stopSay();
    setStep("thinking");
    setError(null);

    const durationSec = Math.max(1, Math.round((Date.now() - answerStartRef.current) / 1000));
    const words = text.split(/\s+/).filter(Boolean).length;

    try {
      const res = await fetch("/api/interview/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          questionId: qid,
          answer: text,
          inputMode: "voice",
          timeTakenSec: durationSec,
          voiceMetrics: {
            words,
            durationSec,
            wpm: Math.round(words / (durationSec / 60)),
            fillerCount: (text.match(FILLERS) ?? []).length,
          },
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Could not score your answer. Try again.");
      setResult(j as Result);
      setStep("feedback");
      if ((j as Result).feedback) void say((j as Result).feedback as string); // the interviewer reacts out loud
    } catch (e) {
      setError((e as Error).message);
      setStep("answering"); // the answer is still captured, so the student can send it again
      startListening();
    }
  }

  // skip: the question scores 0 (like in a real interview), no AI call, and the next question starts
  async function skipQuestion() {
    if (!qid) return;
    stopListening();
    stopSay();
    setStep("thinking");
    setError(null);
    try {
      const res = await fetch("/api/interview/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, questionId: qid, answer: "", skipped: true, inputMode: "voice" }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Could not skip this question. Try again.");
      if ((j as Result).done) return void finish();
      nextLeadRef.current = "No problem, let's move on.";
      await load(); // the new question starts by itself
    } catch (e) {
      setError((e as Error).message);
      setStep("answering");
      startListening();
    }
  }

  async function finish() {
    setFinishing(true);
    setError(null);
    stopListening();
    stopSay();
    try {
      const res = await fetch("/api/interview/finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Could not finish the interview. Try again.");
      router.push(`/interview/${sessionId}/report`);
    } catch (e) {
      setError((e as Error).message);
      setFinishing(false);
      setConfirmEnd(false);
    }
  }

  /* ----- screens ----- */
  if (loadError) {
    return (
      <main className="container-x se-page">
        <div className="se-done">
          <h1 className="display">We could not open this interview</h1>
          <p>{loadError}</p>
          <Link href="/interview" className="se-next">
            Back to interviews
          </Link>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="container-x se-page">
        <div className="se-skel" style={{ height: 64 }} />
        <div className="se-stagegrid">
          <div className="se-skel" style={{ height: 420 }} />
          <div className="se-skel" style={{ height: 420 }} />
        </div>
      </main>
    );
  }

  const { session } = data;
  const total = session.totalQuestions;
  const answeredCount = data.answered + (step === "feedback" ? 1 : 0);
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const avatarState: AvatarState = talking
    ? "speaking"
    : step === "answering"
      ? "listening"
      : step === "thinking"
        ? "thinking"
        : "idle";
  const firstName = user?.firstName ?? "You";

  // every question was answered but the interview was not finished yet
  if (!current) {
    return (
      <main className="container-x se-page">
        <div className="se-done">
          <h1 className="display">You answered every question</h1>
          <p>Finish the interview to see your scored report.</p>
          <button type="button" className="se-next" onClick={finish} disabled={finishing}>
            {finishing && <Loader2 size={18} className="se-spin" />}
            Finish and see report
          </button>
          {error && (
            <p className="se-error" role="alert">
              {error}
            </p>
          )}
        </div>
      </main>
    );
  }

  const camReady = perm === "granted" && (stream?.getVideoTracks().length ?? 0) > 0;
  const micReady = perm === "granted" && (stream?.getAudioTracks().length ?? 0) > 0;
  const canStart = camReady && micReady && speechOk === true;

  const metaChips = (
    <div className="se-meta">
      <span className="se-chip">{MODE_LABEL[session.mode] ?? session.mode}</span>
      {session.role && <span className="se-chip alt">{session.role}</span>}
      {session.difficulty && <span className="se-chip alt">{session.difficulty.toLowerCase()}</span>}
    </div>
  );

  /* ───────── lobby: allow camera and microphone, check the voice, then start ───────── */
  if (!started) {
    return (
      <main className="container-x se-page">
        <header className="se-top">
          {metaChips}
          <span className="se-progress">
            <span>{total} questions</span>
          </span>
          <Link href="/interview" className="se-end">
            Leave
          </Link>
        </header>

        <div className="se-stagegrid">
          <section className="se-tile ai" aria-label="Interviewer">
            <div className="se-tile-bar">
              <span className="se-name">MockMind Interviewer</span>
              <span className={`se-state ${talking ? "speaking" : ""}`}>{talking ? "Speaking" : "Waiting for you"}</span>
            </div>
            <AiAvatar state={talking ? "speaking" : "idle"} />
            <div className="se-caption">
              <p className="se-question">
                {`Hi${user?.firstName ? ` ${user.firstName}` : ""}! I will ask you ${total} questions, one at a time. Answer out loud, like a real interview. First, allow your camera and microphone.`}
              </p>
            </div>
          </section>

          <section className="se-tile you" ref={levelRef} aria-label="Your camera">
            {camReady ? (
              <>
                <SelfView stream={stream} camOn={camOn} />
                <div className="se-overlay-top">
                  <span className="se-badge">{firstName}</span>
                  <button
                    type="button"
                    className="se-icon-btn"
                    onClick={toggleCam}
                    aria-pressed={!camOn}
                    aria-label={camOn ? "Turn the camera off" : "Turn the camera on"}
                  >
                    {camOn ? <Camera size={16} /> : <CameraOff size={16} />}
                  </button>
                </div>
                {!camOn && (
                  <div className="se-camoff">
                    <CameraOff size={28} />
                    <span>Camera is off</span>
                  </div>
                )}
                <div className="se-meter-wrap">
                  <Mic size={16} aria-hidden="true" />
                  <MicMeter />
                  <span>Say something to test your microphone</span>
                </div>
              </>
            ) : (
              <div className="se-perm">
                <Camera size={34} aria-hidden="true" />
                <h2 className="display">Allow camera and microphone</h2>
                <p>
                  You will see yourself on screen like a video call. Your video stays on your device and is not
                  recorded or uploaded.
                </p>
                <button type="button" className="se-allow" onClick={enableDevices} disabled={perm === "asking"}>
                  {perm === "asking" ? <Loader2 size={18} className="se-spin" /> : <Camera size={18} />}
                  {perm === "denied" ? "Try again" : "Allow camera and microphone"}
                </button>
                {permMsg && (
                  <p className="se-error" role="alert">
                    {permMsg}
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        <section className="se-lobby-foot">
          <ul className="se-checks" aria-label="Setup checklist">
            <li className={camReady ? "ok" : ""}>
              {camReady ? <Check size={16} /> : <X size={16} />} Camera {camReady ? "is on" : "needs access"}
            </li>
            <li className={micReady ? "ok" : ""}>
              {micReady ? <Check size={16} /> : <X size={16} />} Microphone {micReady ? "is on" : "needs access"}
            </li>
            <li className={speechOk ? "ok" : speechOk === false ? "bad" : ""}>
              {speechOk ? <Check size={16} /> : <X size={16} />}{" "}
              {speechOk === false ? "Voice answers need Chrome or Edge" : "Voice recognition is available"}
            </li>
          </ul>

          {voices.length > 0 && (
            <div className="se-voice">
              <label htmlFor="se-voice">Interviewer voice</label>
              <select id="se-voice" className="se-select" value={voiceURI} onChange={(e) => chooseVoice(e.target.value)}>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name}
                    {v.localService ? "" : " (online)"}
                  </option>
                ))}
              </select>
              <button type="button" className="se-ghost" onClick={testVoice}>
                <Volume2 size={16} /> Hear a sample
              </button>
            </div>
          )}
          <p className="se-hint-line">
            If the voice sounds broken, pick a voice that is not marked online and use wired headphones or speakers:
            Bluetooth headsets lower the sound quality while the microphone is open. Sit in a quiet place, look at the
            camera and speak at a steady pace.
          </p>

          <button type="button" className="se-start" onClick={startInterview} disabled={!canStart}>
            Start interview <ArrowRight size={18} />
          </button>
        </section>
      </main>
    );
  }

  /* ───────── the live interview ───────── */
  const allWords = [
    ...liveBase.split(/\s+/).filter(Boolean).map((w) => ({ w, interim: false })),
    ...liveInterim.split(/\s+/).filter(Boolean).map((w) => ({ w, interim: true })),
  ];
  const capOffset = Math.max(0, allWords.length - 30); // show the last 30 words, so a long answer stays readable
  const capWords = allWords.slice(capOffset);

  return (
    <main className="container-x se-page">
      <header className="se-top">
        {metaChips}
        <div className="se-progress" aria-label={`Question ${current.order} of ${total}`}>
          <span>
            Question {current.order} of {total}
          </span>
          <div
            className="se-segs"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={answeredCount}
          >
            {Array.from({ length: total }, (_, i) => (
              <i key={i} className={i < answeredCount ? "done" : i === answeredCount ? "now" : ""} />
            ))}
          </div>
        </div>
        <button type="button" className="se-end" onClick={() => setConfirmEnd(true)} disabled={finishing}>
          End interview
        </button>
      </header>

      {confirmEnd && (
        <div className="se-confirm" role="alertdialog" aria-label="End the interview">
          <p>
            End the interview now? Only the {answeredCount} question{answeredCount === 1 ? "" : "s"} you answered will
            be scored.
          </p>
          <div>
            <button type="button" className="se-end danger" onClick={finish} disabled={finishing}>
              {finishing ? "Ending..." : "Yes, end and see report"}
            </button>
            <button type="button" className="se-end" onClick={() => setConfirmEnd(false)}>
              Keep going
            </button>
          </div>
        </div>
      )}

      <div className="se-stagegrid">
        {/* ───────── left: the AI interviewer ───────── */}
        <section className="se-tile ai" aria-label="Interviewer">
          <div className="se-tile-bar">
            <div>
              <span className="se-name">MockMind Interviewer</span>
              <span className={`se-state ${avatarState}`}>{STATE_TEXT[avatarState]}</span>
            </div>
            <div className="se-tools">
              <button
                type="button"
                className="se-icon-btn"
                onClick={repeatQuestion}
                disabled={step === "thinking" || step === "feedback"}
                aria-label="Hear the question again"
                title="Hear the question again"
              >
                <RotateCcw size={16} />
              </button>
              <button
                type="button"
                className="se-icon-btn"
                onClick={toggleMute}
                aria-pressed={muted}
                aria-label={muted ? "Turn the interviewer voice on" : "Mute the interviewer voice"}
                title={muted ? "Voice is off" : "Voice is on"}
              >
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            </div>
          </div>

          <AiAvatar state={avatarState} />

          <div className="se-caption">
            <div className="se-tags">
              {current.phase && <span className="se-tag">{current.phase}</span>}
              {current.topic && <span className="se-tag">{current.topic}</span>}
            </div>
            <p className="se-question" aria-hidden="true">
              {sayWords.slice(0, revealed).map((w, i) => (
                <span key={i} className="se-w">
                  {w}{" "}
                </span>
              ))}
              {talking && <span className="se-caret" />}
            </p>
            <span className="se-sr" aria-live="polite">
              {sayWords.join(" ")}
            </span>
          </div>
        </section>

        {/* ───────── right: you, on camera ───────── */}
        <section className="se-tile you" ref={levelRef} data-live={listening} aria-label="Your camera">
          <SelfView stream={stream} camOn={camOn} />
          {!camOn && (
            <div className="se-camoff">
              <CameraOff size={28} />
              <span>Camera is off</span>
            </div>
          )}

          <div className="se-overlay-top">
            <span className="se-badge">
              {firstName}
              {listening && <span className="se-rec-dot" aria-label="Listening" />}
            </span>
            <button
              type="button"
              className="se-icon-btn"
              onClick={toggleCam}
              aria-pressed={!camOn}
              aria-label={camOn ? "Turn the camera off" : "Turn the camera on"}
            >
              {camOn ? <Camera size={16} /> : <CameraOff size={16} />}
            </button>
          </div>

          {step === "answering" && (
            <div className="se-captions" aria-live="polite">
              {capWords.length > 0 ? (
                <p>
                  {capWords.map((c, i) => (
                    <span key={capOffset + i} className={`se-w${c.interim ? " interim" : ""}`}>
                      {c.w}{" "}
                    </span>
                  ))}
                </p>
              ) : (
                <p className="se-waiting">
                  {listening ? "Listening... start speaking" : "Microphone is paused"}
                  <MicMeter />
                </p>
              )}
            </div>
          )}
        </section>
      </div>

      {/* ───────── controls and your score ───────── */}
      <section className="se-panel" aria-label="Your answer">
        {step === "speaking" && (
          <div className="se-hint">
            <p>Listen to the question. Your microphone opens when the interviewer finishes.</p>
            <div className="se-row">
              <button type="button" className="se-skip" onClick={skipSpeaking}>
                Skip to my answer <ArrowRight size={14} />
              </button>
              <button type="button" className="se-skip warn" onClick={skipQuestion}>
                <SkipForward size={14} /> Skip question
              </button>
            </div>
          </div>
        )}

        {step === "answering" && (
          <div className="se-listen">
            <div className="se-listen-top">
              <span className={`se-rec${listening ? " on" : ""}`}>{listening ? "Listening" : "Microphone paused"}</span>
              <span className="se-count">{words} words</span>
            </div>
            <p className="se-hint-line">
              Speak your answer out loud. Your words appear on your video. Press Done answering when you finish.
            </p>
            <div className="se-row">
              <button
                type="button"
                className={`se-mic${listening ? " on" : ""}`}
                aria-pressed={listening}
                onClick={listening ? stopListening : startListening}
              >
                {listening ? <MicOff size={16} /> : <Mic size={16} />}
                {listening ? "Pause microphone" : "Resume microphone"}
              </button>
              <button type="button" className="se-ghost" onClick={redoAnswer} disabled={!answer}>
                <RotateCcw size={16} /> Redo answer
              </button>
              <button type="button" className="se-ghost" onClick={repeatQuestion}>
                <Volume2 size={16} /> Repeat question
              </button>
              <button type="button" className="se-ghost warn" onClick={skipQuestion} title="A skipped question scores 0">
                <SkipForward size={16} /> Skip question
              </button>
              <button type="button" className="se-submit" onClick={submit} disabled={!answer.trim()}>
                Done answering <ArrowRight size={16} />
              </button>
            </div>
            {error && (
              <p className="se-error" role="alert">
                {error}
              </p>
            )}
          </div>
        )}

        {step === "thinking" && (
          <div className="se-thinking" role="status">
            <Loader2 size={22} className="se-spin" />
            <p>Just a moment...</p>
          </div>
        )}

        {step === "feedback" && result && (
          <div className="se-result">
            <div className="se-result-main">
              <p className="se-qrecap">
                Q{current.order}: {qtext}
              </p>
              <div className="se-score" data-tone={tone(result.score)}>
                <b>
                  <CountUp to={result.score ?? 0} />
                </b>
                <span>/10</span>
              </div>
              {result.feedback && <p className="se-feedback">{result.feedback}</p>}
              {result.rubric && (
                <div className="se-rbs">
                  {(Object.keys(RUBRIC_LABEL) as (keyof Rubric)[]).map((k) => (
                    <div key={k} className="se-rb">
                      <span>{RUBRIC_LABEL[k]}</span>
                      <div className="se-track">
                        <span style={{ width: `${(result.rubric?.[k] ?? 0) * 10}%` }} />
                      </div>
                      <b>{result.rubric?.[k] ?? 0}</b>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="se-result-side">
              {result.missedPoints.length > 0 && (
                <div>
                  <h3 className="se-sub">What you can add</h3>
                  <ul className="se-list">
                    {result.missedPoints.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
              {result.expectedAnswer && (
                <details className="se-details">
                  <summary>See a model answer</summary>
                  <p>{result.expectedAnswer}</p>
                </details>
              )}
              <button
                type="button"
                className="se-next"
                onClick={result.done ? finish : () => void load()}
                disabled={finishing}
              >
                {finishing && <Loader2 size={18} className="se-spin" />}
                {result.done ? "Finish and see report" : "Next question"}
                {!finishing && <ArrowRight size={18} />}
              </button>
              {error && (
                <p className="se-error" role="alert">
                  {error}
                </p>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}