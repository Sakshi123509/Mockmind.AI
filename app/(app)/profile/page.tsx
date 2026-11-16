"use client";

import {
  useCallback,
  useEffect,
  useState,
  type DragEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { useUser } from "@clerk/nextjs";
import {
  ArrowRight,
  FileText,
  Link2,
  Loader2,
  Mail,
  Phone,
  UploadCloud,
  User,
} from "lucide-react";

// @ts-expect-error CSS is handled by the Next.js bundler.
import "./profile.css";

/* ───────── types + helpers ───────── */
type ProfileData = {
  targetRole: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  requirePhone: boolean;
  resume: {
    id: string;
    fileName: string;
    createdAt: string;
    analyses: { atsScore: number }[];
  } | null;
};

type ClerkUser = NonNullable<ReturnType<typeof useUser>["user"]>;
type PhoneRes = ClerkUser["phoneNumbers"][number];

const ROLES = [
  "SDE (general)",
  "Frontend Developer",
  "MERN Stack Developer",
  "Java Full Stack Developer",
  "Backend Developer",
  "AI Engineer",
  "ML Developer",
  "DevOps Engineer",
  "Data Analyst",
];

const errMsg = (e: unknown) =>
  (e as { errors?: { longMessage?: string }[] })?.errors?.[0]?.longMessage ??
  (e as Error)?.message ??
  "Something went wrong";

async function patchProfile(body: Record<string, string>) {
  const res = await fetch("/api/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const j = await res.json().catch(() => ({}));
    throw new Error(j.error ?? "Could not save");
  }
}

type Msg = { ok: boolean; text: string } | null;
const Feedback = ({ msg }: { msg: Msg }) =>
  msg ? <p className={`pf-msg ${msg.ok ? "ok" : "err"}`}>{msg.text}</p> : null;

function Badge({
  kind,
  children,
}: {
  kind: "ok" | "todo" | "opt";
  children: ReactNode;
}) {
  return <span className={`pf-badge ${kind}`}>{children}</span>;
}

function Card({
  icon,
  title,
  badge,
  done,
  wide,
  children,
}: {
  icon: ReactNode;
  title: string;
  badge: ReactNode;
  done?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className={`glass pf-card${done ? " is-done" : ""}${wide ? " pf-wide" : ""}`}
    >
      <div className="pf-card-head">
        <span className="pf-icon">{icon}</span>
        <h2 className="display">{title}</h2>
        {badge}
      </div>
      {children}
    </section>
  );
}

const Spinner = () => <Loader2 size={16} className="pf-spin" />;

/* ───────── 1. personal details ───────── */
function DetailsCard({
  user,
  data,
  reload,
}: {
  user: ClerkUser;
  data: ProfileData;
  reload: () => Promise<void>;
}) {
  const [first, setFirst] = useState(user.firstName ?? "");
  const [last, setLast] = useState(user.lastName ?? "");
  const [role, setRole] = useState(data.targetRole ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      await user.update({ firstName: first.trim(), lastName: last.trim() });
      await patchProfile({ targetRole: role });
      await reload();
      setMsg({ ok: true, text: "Saved" });
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card
      icon={<User size={16} />}
      title="Personal details"
      badge={<Badge kind="opt">Optional</Badge>}
    >
      <div className="pf-two">
        <div className="pf-field">
          <label htmlFor="pf-first">First name</label>
          <input
            id="pf-first"
            className="pf-input"
            value={first}
            onChange={(e) => setFirst(e.target.value)}
          />
        </div>
        <div className="pf-field">
          <label htmlFor="pf-last">Last name</label>
          <input
            id="pf-last"
            className="pf-input"
            value={last}
            onChange={(e) => setLast(e.target.value)}
          />
        </div>
      </div>
      <div className="pf-field">
        <label htmlFor="pf-role">Target role</label>
        <select
          id="pf-role"
          className="pf-input"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="">Select a role</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>
      <div className="pf-row">
        <button
          className="pf-btn pf-btn-primary"
          onClick={save}
          disabled={busy}
        >
          {busy && <Spinner />} Save details
        </button>
      </div>
      <Feedback msg={msg} />
    </Card>
  );
}

/* ───────── 2. email ───────── */
function EmailCard({ user }: { user: ClerkUser }) {
  const email = user.primaryEmailAddress;
  const verified = email?.verification?.status === "verified";

  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  async function send() {
    if (!email) return;
    setBusy(true);
    setMsg(null);
    try {
      await email.prepareVerification({ strategy: "email_code" });
      setSent(true);
      setMsg({ ok: true, text: "Code sent. Check your inbox." });
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    if (!email) return;
    setBusy(true);
    setMsg(null);
    try {
      await email.attemptVerification({ code });
      await user.reload();
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card
      icon={<Mail size={20} />}
      title="Email"
      done={verified}
      badge={
        verified ? (
          <Badge kind="ok">Verified</Badge>
        ) : (
          <Badge kind="todo">Required</Badge>
        )
      }
    >
      <p className="pf-value">
        {email?.emailAddress ?? "No email on this account"}
      </p>

      {!verified && !sent && (
        <div className="pf-row">
          <button
            className="pf-btn pf-btn-primary"
            onClick={send}
            disabled={busy || !email}
          >
            {busy && <Spinner />} Send verification code
          </button>
        </div>
      )}
      {!verified && sent && (
        <div className="pf-row">
          <input
            className="pf-input"
            inputMode="numeric"
            placeholder="6-digit code"
            value={code}
            onChange={(e) => setCode(e.target.value.trim())}
          />
          <button
            className="pf-btn pf-btn-primary"
            onClick={verify}
            disabled={busy || code.length < 6}
          >
            {busy && <Spinner />} Verify
          </button>
        </div>
      )}
      <Feedback msg={msg} />
    </Card>
  );
}

/* ───────── 3. phone ───────── */
function PhoneCard({ user, required }: { user: ClerkUser; required: boolean }) {
  const verifiedPhone = user.phoneNumbers.find(
    (p) => p.verification?.status === "verified",
  );

  const [number, setNumber] = useState("+91");
  const [pending, setPending] = useState<PhoneRes | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  async function sendCode() {
    const normalized = number.replace(/[\s-]/g, "");
    if (!/^\+\d{8,15}$/.test(normalized)) {
      setMsg({
        ok: false,
        text: "Use international format, like +919876543210",
      });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      // reuse a number that was added earlier but never verified
      const target =
        user.phoneNumbers.find((p) => p.phoneNumber === normalized) ??
        (await user.createPhoneNumber({ phoneNumber: normalized }));
      await target.prepareVerification();
      setPending(target);
      setMsg({ ok: true, text: "Code sent by SMS." });
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    if (!pending) return;
    setBusy(true);
    setMsg(null);
    try {
      await pending.attemptVerification({ code });
      await user.reload();
      setPending(null);
      setMsg(null);
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card
      icon={<Phone size={20} />}
      title="Phone number"
      done={!!verifiedPhone}
      badge={
        verifiedPhone ? (
          <Badge kind="ok">Verified</Badge>
        ) : required ? (
          <Badge kind="todo">Required</Badge>
        ) : (
          <Badge kind="opt">Optional</Badge>
        )
      }
    >
      {verifiedPhone ? (
        <p className="pf-value">{verifiedPhone.phoneNumber}</p>
      ) : !pending ? (
        <div className="pf-row">
          <input
            className="pf-input"
            type="tel"
            placeholder="+91 98765 43210"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
          />
          <button
            className="pf-btn pf-btn-primary"
            onClick={sendCode}
            disabled={busy || number.length < 8}
          >
            {busy && <Spinner />} Send code
          </button>
        </div>
      ) : (
        <div className="pf-row">
          <input
            className="pf-input"
            inputMode="numeric"
            placeholder="Code from SMS"
            value={code}
            onChange={(e) => setCode(e.target.value.trim())}
          />
          <button
            className="pf-btn pf-btn-primary"
            onClick={verify}
            disabled={busy || code.length < 6}
          >
            {busy && <Spinner />} Verify
          </button>
        </div>
      )}
      <Feedback msg={msg} />
    </Card>
  );
}

/* ───────── 4. social links ───────── */
function LinksCard({
  data,
  reload,
}: {
  data: ProfileData;
  reload: () => Promise<void>;
}) {
  const [github, setGithub] = useState(data.githubUrl ?? "");
  const [linkedin, setLinkedin] = useState(data.linkedinUrl ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      await patchProfile({ githubUrl: github, linkedinUrl: linkedin });
      await reload();
      setMsg({ ok: true, text: "Saved" });
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card
      icon={<Link2 size={20} />}
      title="GitHub and LinkedIn"
      badge={<Badge kind="opt">Optional</Badge>}
    >
      <div className="pf-field">
        <label htmlFor="pf-gh">GitHub profile</label>
        <input
          id="pf-gh"
          className="pf-input"
          placeholder="https://github.com/username"
          value={github}
          onChange={(e) => setGithub(e.target.value)}
        />
      </div>
      <div className="pf-field">
        <label htmlFor="pf-li">LinkedIn profile</label>
        <input
          id="pf-li"
          className="pf-input"
          placeholder="https://linkedin.com/in/username"
          value={linkedin}
          onChange={(e) => setLinkedin(e.target.value)}
        />
      </div>
      <div className="pf-row">
        <button
          className="pf-btn pf-btn-primary"
          onClick={save}
          disabled={busy}
        >
          {busy && <Spinner />} Save links
        </button>
      </div>
      <Feedback msg={msg} />
    </Card>
  );
}

/* ───────── 5. resume ───────── */
function ResumeCard({
  data,
  reload,
}: {
  data: ProfileData;
  reload: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const resume = data.resume;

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
      await reload();
      if (j.indexed) setMsg({ ok: true, text: "Resume uploaded and indexed." });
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

  return (
    <Card
      wide
      icon={<FileText size={20} />}
      title="Resume"
      done={!!resume}
      badge={
        resume ? (
          <Badge kind="ok">Uploaded</Badge>
        ) : (
          <Badge kind="todo">Required</Badge>
        )
      }
    >
      {resume && (
        <div className="pf-resume-row">
          <FileText size={18} aria-hidden="true" />
          <div>
            <p className="pf-value">{resume.fileName}</p>
            <p className="pf-help">
              Uploaded {new Date(resume.createdAt).toLocaleDateString()}
              {resume.analyses[0]
                ? ` · ATS score ${resume.analyses[0].atsScore}`
                : ""}
            </p>
          </div>
        </div>
      )}

      <label
        className={`pf-drop${drag ? " drag" : ""}`}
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
          disabled={busy}
          onChange={(e) => upload(e.target.files?.[0])}
        />
        {busy ? (
          <Loader2 size={24} className="pf-spin" />
        ) : (
          <UploadCloud size={24} />
        )}
        <span>
          {resume
            ? "Drop a new PDF here to replace it"
            : "Drop your resume here, or click to choose a PDF (max 4 MB)"}
        </span>
      </label>
      <Feedback msg={msg} />
    </Card>
  );
}

/* ───────── page ───────── */
export default function ProfilePage() {
  const { isLoaded, user } = useUser();
  const [data, setData] = useState<ProfileData | null>(null);

  const reload = useCallback(async () => {
    const res = await fetch("/api/profile", { cache: "no-store" });
    if (res.ok) setData(await res.json());
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const header = (
    <div className="pf-top">
      <Link href="/" className="logo display">
        <span className="logo-mark" aria-hidden="true" />
        MockMind
      </Link>
      <Link href="/" className="pf-back">
        Back to home
      </Link>
    </div>
  );

  if (!isLoaded || !user || !data) {
    return (
      <main className="container-x pf-page">
        {header}
        <div className="pf-skel" style={{ height: 120 }} />
        <div className="pf-grid">
          <div className="pf-skel" />
          <div className="pf-skel" />
          <div className="pf-skel" />
          <div className="pf-skel" />
        </div>
      </main>
    );
  }

  const emailOk = user.primaryEmailAddress?.verification?.status === "verified";
  const phoneOk = user.phoneNumbers.some(
    (p) => p.verification?.status === "verified",
  );
  
  const resumeOk = !!data.resume;

  const required = [emailOk, resumeOk, ...(data.requirePhone ? [phoneOk] : [])];
  const doneCount = required.filter(Boolean).length;
  const pct = Math.round((doneCount / required.length) * 100);
  const complete = doneCount === required.length;

  return (
    <main className="container-x pf-page">
      {header}

      <section className="glass pf-hero fade-up">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pf-avatar" src={user.imageUrl} alt="" />
        <div className="pf-id">
          <h1 className="display">
            {complete
              ? "Your profile is ready"
              : `Hi ${user.firstName ?? "there"}, let's finish your profile`}
          </h1>
          <p>
            {user.primaryEmailAddress?.emailAddress}
            {data.targetRole ? ` · ${data.targetRole}` : ""}
          </p>
        </div>
        <div className="pf-meter">
          <div
            className="pf-ring"
            style={{ ["--p" as string]: pct }}
            role="img"
            aria-label={`${pct}% complete`}
          >
            <b>{pct}%</b>
          </div>
          {complete ? (
            <Link href="/dashboard" className="pf-btn pf-btn-primary">
              Go to dashboard <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ) : (
            <p className="pf-help">
              {doneCount} of {required.length} required steps done. The
              dashboard unlocks when all are complete.
            </p>
          )}
        </div>
      </section>

      <div className="pf-grid fade-up" style={{ ["--d" as string]: ".1s" }}>
        <EmailCard user={user} />
        <PhoneCard user={user} required={data.requirePhone} />
        <DetailsCard user={user} data={data} reload={reload} />
        <LinksCard data={data} reload={reload} />
        <ResumeCard data={data} reload={reload} />
      </div>
    </main>
  );
}
