import type { Facts } from "@/lib/ats-checks";
import { keywordsFor } from "./ats-keywords";

/*
 * The score is computed here, from things that can be counted. The AI model never writes a number.
 *
 *   Skills match for the role  60   (core skills 40, nice-to-have 20)
 *   Impact of bullet points    16
 *   Parsing and contact         8
 *   Sections                    8
 *   Readability                 8
 */
export type Part = {
  key: string;
  label: string;
  score: number;
  max: number;
  evidence: string; // what was found
  deductions: string; // what cost points
};

export type ScoreResult = {
  parts: Part[];
  total: number;
  foundMust: string[];
  missingMust: string[];
  foundNice: string[];
  missingNice: string[];
  mustCoverage: number; // 0..1, weighted
  verbShare: number;
  numberShare: number;
  bullets: number;
};

// word stems: a bullet "starts with an action verb" if its first word starts with one of these
const VERB_STEMS = (
  "built build develop design implement integrat creat engineer architect author contribut collaborat led lead manag " +
  "coordinat deploy optimi improv reduc increas automat analy diagnos resolv standardi model configur maintain deliver " +
  "execut establish launch migrat refactor test debug document present organi mentor train research evaluat streamlin " +
  "enhanc extend wrote write produc publish introduc applied utili leverag support drove drive spearhead generat process " +
  "monitor secur scal assist participat solv rank complet achiev won earn conduct perform operat program prototyp " +
  "simulat track handl review fix enabl power connect ship initiat orchestrat pars quer visuali clean transform " +
  "benchmark investigat identif convert explor craft formulat validat verif scor"
).split(/\s+/);

const startsWithVerb = (bullet: string) => {
  const w = (bullet.split(/\s+/)[0] ?? "").toLowerCase().replace(/[^a-z]/g, "");
  return w.length > 2 && VERB_STEMS.some((s) => w.startsWith(s));
};

const MARKER = /^\s*[•▪●◦*\-–]\s*(\S.*)$/;

// bullet text, with wrapped continuation lines (they start with a lowercase letter) joined on
function getBullets(text: string): string[] {
  const out: string[] = [];
  let cur: string | null = null;
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(MARKER);
    if (m) {
      if (cur) out.push(cur);
      cur = m[1].trim();
    } else if (cur && /^\s*[a-z]/.test(line)) {
      cur += " " + line.trim();
    } else {
      if (cur) out.push(cur);
      cur = null;
    }
  }
  if (cur) out.push(cur);
  return out;
}

const pct = (n: number) => `${Math.round(n * 100)}%`;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const scale = (raw: number, rawMax: number, max: number) => Math.round((raw / rawMax) * max);

export function scoreResume(text: string, role: string, facts: Facts): ScoreResult {
  const set = keywordsFor(role);
  const parts: Part[] = [];

  /* ---------- 1. skills match for the role (60) ---------- */
  const foundMustK = set.must.filter((x) => x.re.test(text));
  const missingMustK = set.must.filter((x) => !x.re.test(text));
  const foundNiceK = set.nice.filter((x) => x.re.test(text));
  const missingNiceK = set.nice.filter((x) => !x.re.test(text));

  const totalW = set.must.reduce((s, x) => s + x.w, 0);
  const foundW = foundMustK.reduce((s, x) => s + x.w, 0);
  const mustCoverage = foundW / totalW;
  const niceCoverage = foundNiceK.length / set.nice.length;
  const kwScore = Math.round(40 * mustCoverage + 20 * niceCoverage);

  parts.push({
    key: "keywords",
    label: `Skills match for ${role}`,
    score: kwScore,
    max: 60,
    evidence:
      `Core skills found ${foundMustK.length}/${set.must.length}: ${foundMustK.map((x) => x.label).join(", ") || "none"}. ` +
      `Nice-to-have found ${foundNiceK.length}/${set.nice.length}${foundNiceK.length ? ": " + foundNiceK.map((x) => x.label).join(", ") : ""}.`,
    deductions:
      [
        missingMustK.length ? `Core skills not found: ${missingMustK.map((x) => x.label).join(", ")}.` : "",
        missingNiceK.length ? `Nice-to-have not found: ${missingNiceK.map((x) => x.label).join(", ")}.` : "",
      ]
        .filter(Boolean)
        .join(" ") || "None",
  });

  /* ---------- 2. parsing and contact details (8) ---------- */
  const hyphenOk = !/[\u2010\u2011]/.test(text);
  const sectionCount = [facts.sections.education, facts.sections.skills, facts.sections.projects || facts.sections.experience].filter(Boolean).length;
  const parsingRaw =
    (facts.hasEmail ? 4 : 0) + (facts.hasPhone ? 3 : 0) + (facts.hasLinkedIn ? 1.5 : 0) + (facts.hasGitHub ? 1.5 : 0) +
    sectionCount + (hyphenOk ? 1 : 0) + (facts.chars >= 1200 ? 1 : 0); // out of 15
  const parsingLost = [
    !facts.hasEmail && "no email",
    !facts.hasPhone && "no phone number",
    !facts.hasLinkedIn && "no LinkedIn",
    !facts.hasGitHub && "no GitHub",
    sectionCount < 3 && "a standard section heading is missing",
    !hyphenOk && "special hyphen characters",
    facts.chars < 1200 && "very little text could be read",
  ].filter(Boolean);
  parts.push({
    key: "parsing",
    label: "ATS parsing and contact details",
    score: scale(parsingRaw, 15, 8),
    max: 8,
    evidence: `Email ${facts.hasEmail ? "yes" : "no"}, phone ${facts.hasPhone ? "yes" : "no"}, LinkedIn ${facts.hasLinkedIn ? "yes" : "no"}, GitHub ${facts.hasGitHub ? "yes" : "no"}, ${sectionCount}/3 core sections found.`,
    deductions: parsingLost.length ? `Lost points for: ${parsingLost.join(", ")}.` : "None",
  });

  /* ---------- 3. impact of the bullets (16) ---------- */
  const bullets = getBullets(text);
  let verbShare = 0;
  let numberShare = 0;
  let impactRaw: number; // out of 25
  let impactEvidence: string;
  let impactLost: string;

  if (bullets.length < 4) {
    impactRaw = 12; // bullets not visible in the extracted text: neutral score instead of a guess
    impactEvidence = "Bullet points could not be detected clearly in the extracted text.";
    impactLost = "Could not measure action verbs and numbers.";
  } else {
    verbShare = bullets.filter(startsWithVerb).length / bullets.length;
    numberShare = bullets.filter((b) => /\d/.test(b)).length / bullets.length;
    const avgWords = bullets.reduce((s, b) => s + b.split(/\s+/).length, 0) / bullets.length;
    const lenPts = avgWords >= 10 && avgWords <= 28 ? 5 : avgWords >= 7 && avgWords <= 35 ? 3 : 1;
    impactRaw = 10 * clamp(verbShare / 0.7, 0, 1) + 10 * clamp(numberShare / 0.6, 0, 1) + lenPts;
    impactEvidence = `${bullets.length} bullets: ${pct(verbShare)} start with an action verb, ${pct(numberShare)} contain a number, average ${Math.round(avgWords)} words.`;
    const lost = [
      verbShare < 0.7 && "too few bullets start with an action verb",
      numberShare < 0.6 && "not enough bullets show a number or result",
      lenPts < 5 && "bullet length is outside the 10 to 28 word range",
    ].filter(Boolean);
    impactLost = lost.length ? `Lost points because ${lost.join(", ")}.` : "None";
  }
  parts.push({
    key: "impact",
    label: "Impact of bullet points",
    score: scale(impactRaw, 25, 16),
    max: 16,
    evidence: impactEvidence,
    deductions: impactLost,
  });

  /* ---------- 4. sections (8) ---------- */
  const has = {
    education: facts.sections.education,
    skills: facts.sections.skills,
    projects: facts.sections.projects,
    experience: facts.sections.experience,
    summary: /\b(summary|objective|profile)\b/i.test(text),
    achievements: /\b(achievements?|awards?|certifications?|hackathons?)\b/i.test(text),
  };
  const structureRaw =
    (has.education ? 3 : 0) + (has.skills ? 3 : 0) + (has.projects ? 3 : 0) +
    (has.experience ? 3 : 0) + (has.summary ? 2 : 0) + (has.achievements ? 1 : 0); // out of 15
  const missingSections = Object.entries(has).filter(([, v]) => !v).map(([k]) => k);
  parts.push({
    key: "structure",
    label: "Sections and completeness",
    score: scale(structureRaw, 15, 8),
    max: 8,
    evidence: `Sections found: ${Object.entries(has).filter(([, v]) => v).map(([k]) => k).join(", ") || "none"}.`,
    deductions: missingSections.length ? `Missing: ${missingSections.join(", ")}.` : "None",
  });

  /* ---------- 5. readability (8) ---------- */
  const words = text.split(/\s+/).filter(Boolean).length;
  const wordPts = words >= 350 && words <= 750 ? 6 : (words >= 250 && words < 350) || (words > 750 && words <= 900) ? 4 : 2;
  const firstPerson = text.split(/\r?\n/).filter((l) => /\b(i|my|me|myself)\b/i.test(l) && !/\bi\/o\b/i.test(l)).length;
  const fillerHits = (text.match(/\b(hard[- ]?working|team player|self[- ]motivated|passionate|responsible for|detail[- ]oriented|go[- ]getter|results[- ]driven)\b/gi) ?? []).length;
  const readabilityRaw = wordPts + (firstPerson < 2 ? 2 : 0) + (fillerHits <= 1 ? 2 : 0); // out of 10
  parts.push({
    key: "readability",
    label: "Length and readability",
    score: scale(readabilityRaw, 10, 8),
    max: 8,
    evidence: `${words} words, ${firstPerson} first-person lines, ${fillerHits} filler phrases.`,
    deductions:
      [
        wordPts < 6 && "length is outside the 350 to 750 word range",
        firstPerson >= 2 && "uses I / my in several lines",
        fillerHits > 1 && "uses filler phrases such as hard-working or team player",
      ]
        .filter(Boolean)
        .join(", ") || "None",
  });

  return {
    parts,
    total: parts.reduce((s, p) => s + p.score, 0),
    foundMust: foundMustK.map((x) => x.label),
    missingMust: missingMustK.map((x) => x.label),
    foundNice: foundNiceK.map((x) => x.label),
    missingNice: missingNiceK.map((x) => x.label),
    mustCoverage,
    verbShare,
    numberShare,
    bullets: bullets.length,
  };
}