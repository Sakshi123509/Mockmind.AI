// Shared by the profile page, resume page and API routes.
export const ROLES = [
  "SDE (general)",
  "Frontend Developer",
  "MERN Stack Developer",
  "Java Full Stack Developer",
  "Backend Developer",
  "AI Engineer",
  "ML Developer",
  "DevOps Engineer",
  "Data Analyst",
  "Python Developer",
  "Android Developer",
  "QA / SDET",
] as const;

export type Role = (typeof ROLES)[number];

export const isRole = (v: unknown): v is Role =>
  typeof v === "string" && (ROLES as readonly string[]).includes(v);
