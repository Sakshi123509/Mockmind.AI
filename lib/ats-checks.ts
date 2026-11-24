// Deterministic checks: things code can verify exactly, so the model does not have to guess.

export type Priority = "High" | "Medium" | "Low";

export type CheckFlag = {
  title: string;
  evidence: string;
  problem: string;
  whyItMatters: string;
  fix: string;
  priority: Priority;
};

export type Facts = {
  hasEmail: boolean;
  hasPhone: boolean;
  hasLinkedIn: boolean;
  hasGitHub: boolean;
  sections: { education: boolean; skills: boolean; projects: boolean; experience: boolean };
  bullets: number;
  numberedBullets: number;
  chars: number;
};

export function runChecks(text: string): { facts: Facts; flags: CheckFlag[]; atsPenalty: number } {
  const hasEmail = /[^\s@]+@[^\s@]+\.[^\s@]+/.test(text);

  // phone: a digit run of 10 to 13 digits, with optional + spaces dashes and brackets
  const hasPhone = (text.match(/\+?\d[\d\s().-]{8,}\d/g) ?? []).some((m) => {
    const digits = m.replace(/\D/g, "").length;
    return digits >= 10 && digits <= 13;
  });

  // PDF text extraction only sees link labels, so look for the words, not full URLs
  const hasLinkedIn = /linkedin/i.test(text);
  const hasGitHub = /github/i.test(text);

  const sections = {
    education: /\beducation\b/i.test(text),
    skills: /\bskills\b/i.test(text),
    projects: /\bprojects?\b/i.test(text),
    experience: /\b(experience|internship|work history)\b/i.test(text),
  };

  const bulletLines = text.split(/\r?\n/).filter((l) => /^\s*[•▪●◦*\-–]\s*\S/.test(l));
  const numberedBullets = bulletLines.filter((l) => /\d/.test(l)).length;

  const facts: Facts = {
    hasEmail,
    hasPhone,
    hasLinkedIn,
    hasGitHub,
    sections,
    bullets: bulletLines.length,
    numberedBullets,
    chars: text.length,
  };

  const flags: CheckFlag[] = [];
  let penalty = 0;

  if (!hasEmail) {
    penalty += 3;
    flags.push({
      title: "No email address found",
      evidence: "No email pattern detected in the resume text.",
      problem: "Recruiters and ATS parsers need an email to contact you.",
      whyItMatters: "A resume without a readable email is often dropped before review.",
      fix: "Add your email in the header, as plain text.",
      priority: "High",
    });
  }
  if (!hasPhone) {
    penalty += 2;
    flags.push({
      title: "No phone number found",
      evidence: "No phone number detected in the resume text.",
      problem: "Campus and HR recruiters often call before they email.",
      whyItMatters: "Missing contact details slow down shortlisting.",
      fix: "Add a phone number in the header, for example +91 98765 43210.",
      priority: "High",
    });
  }
  if (!hasLinkedIn && !hasGitHub) {
    penalty += 1;
    flags.push({
      title: "No GitHub or LinkedIn link",
      evidence: "Neither word appears in the resume text.",
      problem: "For software roles, recruiters look at code and profile links.",
      whyItMatters: "GitHub is the quickest proof of project work for a fresher.",
      fix: "Add GitHub and LinkedIn links to the header.",
      priority: "Medium",
    });
  }

  const missing = (["education", "skills"] as const).filter((k) => !sections[k]);
  if (!sections.projects && !sections.experience) missing.push("projects" as never);
  for (const m of missing) {
    penalty += 2;
    flags.push({
      title: `No "${m}" section detected`,
      evidence: `The word "${m}" was not found in the resume text.`,
      problem: `ATS systems look for a clearly labelled ${m} section.`,
      whyItMatters: "Unlabelled sections can be parsed as one block and skipped.",
      fix: `Add a section with a standard heading named "${m[0].toUpperCase()}${m.slice(1)}".`,
      priority: "High",
    });
  }

  if (facts.bullets >= 6 && numberedBullets / facts.bullets < 0.2) {
    flags.push({
      title: "Few bullets show measurable results",
      evidence: `${numberedBullets} of ${facts.bullets} bullet points contain a number.`,
      problem: "Most bullets describe tasks and don't show outcomes.",
      whyItMatters: "Numbers (users, speed, accuracy, scale) make impact believable.",
      fix: "Add real numbers where you have them. Do not invent any.",
      priority: "Medium",
    });
  }

  // special hyphen characters (U+2010, U+2011) are read as nothing by some parsers: "hands-on" becomes "handson"
  const odd = text.match(/\S*[\u2010\u2011]\S*/);
  if (odd) {
    penalty += 1;
    flags.push({
      title: "Special hyphen characters found",
      evidence: `For example: ${odd[0].replace(/[\u2010\u2011]/g, "[special hyphen]").slice(0, 60)}`,
      problem: "Some words use a look-alike hyphen character that parsers can drop, so \"hands-on\" is read as \"handson\".",
      whyItMatters: "Keywords containing a hyphen can fail to match a recruiter search.",
      fix: "Retype those hyphens with the normal hyphen key, or export the PDF again from a clean source.",
      priority: "Medium",
    });
  }

  if (facts.chars < 800) {
    penalty += 2;
    flags.push({
      title: "Resume text looks very short",
      evidence: `Only ${facts.chars} characters were extracted.`,
      problem: "Either the resume is too thin or the PDF text could not be read fully.",
      whyItMatters: "ATS parsers see exactly this extracted text.",
      fix: "Use a text-based PDF (not a scanned image) with all sections filled in.",
      priority: "High",
    });
  }

  return { facts, flags, atsPenalty: Math.min(10, penalty) };
}