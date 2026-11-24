// import { NextResponse } from "next/server";
// import { createHash } from "node:crypto";
// import { getDbUser } from "@/lib/db-user";
// import { prisma } from "@/lib/prisma";
// import { analyseResume } from "@/lib/ats";
// import { isRole } from "@/lib/roles";

// export const runtime = "nodejs";
// export const maxDuration = 30;

// // bump this whenever you change the prompt, anchors or weights in lib/ats.ts
// const PROMPT_VERSION = "v1";

// export async function POST(req: Request) {
//   const user = await getDbUser();
//   if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

//   const resume = await prisma.resume.findFirst({
//     where: { userId: user.id, isActive: true },
//     orderBy: { createdAt: "desc" },
//   });
//   if (!resume?.text)
//     return NextResponse.json({ error: "Upload a resume first" }, { status: 404 });

//   // role comes from the dropdown; only accept known roles (it goes into an AI prompt)
//   const body = await req.json().catch(() => ({}));
//   const role = isRole(body?.role) ? body.role : (user.targetRole ?? "SDE (general)");

//   const hash = createHash("sha256")
//     .update(`${PROMPT_VERSION}|${role}|${resume.text}`)
//     .digest("hex");

//   try {
//     // same resume + role + prompt => reuse the earlier result (same score every time)
//     const previous = await prisma.resumeAnalysis.findFirst({
//       where: { resumeId: resume.id, feedback: { path: ["hash"], equals: hash } },
//       orderBy: { createdAt: "desc" },
//     });

//     if (previous?.feedback) {
//       // save a copy as the newest row so the page shows THIS role's report
//       await prisma.$transaction([
//         prisma.resumeAnalysis.create({
//           data: {
//             resumeId: resume.id,
//             atsScore: previous.atsScore,
//             feedback: JSON.parse(JSON.stringify(previous.feedback)),
//           },
//         }),
//         prisma.resume.update({ where: { id: resume.id }, data: { atsScore: previous.atsScore } }),
//       ]);
//       return NextResponse.json({ ok: true, cached: true });
//     }

//     const result = await analyseResume(resume.text, role);

//     await prisma.$transaction([
//       prisma.resumeAnalysis.create({
//         data: {
//           resumeId: resume.id,
//           atsScore: result.overallScore,
//           feedback: { ...result, role, hash },
//         },
//       }),
//       prisma.resume.update({
//         where: { id: resume.id },
//         data: { atsScore: result.overallScore },
//       }),
//     ]);

//     return NextResponse.json({ ok: true, cached: false, ...result, role });
//   } catch (e) {
//     console.error("ATS analysis failed:", e);
//     return NextResponse.json({ error: "Could not analyze the resume. Try again." }, { status: 502 });
//   }
// }

import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { getDbUser } from "@/lib/db-user";
import { prisma } from "@/lib/prisma";
import { analyseResume } from "@/lib/ats";
import { isRole } from "@/lib/roles";

export const runtime = "nodejs";
export const maxDuration = 60;

// bump this whenever you change the prompt, anchors or weights in lib/ats.ts
const PROMPT_VERSION = "v4";

export async function POST(req: Request) {
  const user = await getDbUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resume = await prisma.resume.findFirst({
    where: { userId: user.id, isActive: true },
    orderBy: { createdAt: "desc" },
  });
  if (!resume?.text)
    return NextResponse.json({ error: "Upload a resume first" }, { status: 404 });

  // role comes from the dropdown; only accept known roles (it goes into an AI prompt)
  const body = await req.json().catch(() => ({}));
  const role = isRole(body?.role) ? body.role : (user.targetRole ?? "SDE (general)");

  const hash = createHash("sha256")
    .update(`${PROMPT_VERSION}|${role}|${resume.text}`)
    .digest("hex");

  try {
    // same resume + role + prompt => reuse the earlier result (same score every time)
    const previous = await prisma.resumeAnalysis.findFirst({
      where: { resumeId: resume.id, feedback: { path: ["hash"], equals: hash } },
      orderBy: { createdAt: "desc" },
    });

    if (previous?.feedback) {
      // save a copy as the newest row so the page shows THIS role's report
      await prisma.$transaction([
        prisma.resumeAnalysis.create({
          data: {
            resumeId: resume.id,
            atsScore: previous.atsScore,
            feedback: JSON.parse(JSON.stringify(previous.feedback)),
          },
        }),
        prisma.resume.update({ where: { id: resume.id }, data: { atsScore: previous.atsScore } }),
      ]);
      return NextResponse.json({ ok: true, cached: true });
    }

    const result = await analyseResume(resume.text, role);

    await prisma.$transaction([
      prisma.resumeAnalysis.create({
        data: {
          resumeId: resume.id,
          atsScore: result.overallScore,
          feedback: { ...result, role, hash },
        },
      }),
      prisma.resume.update({
        where: { id: resume.id },
        data: { atsScore: result.overallScore },
      }),
    ]);

    return NextResponse.json({ ok: true, cached: false, ...result, role });
  } catch (e) {
    console.error("ATS analysis failed:", e);
    return NextResponse.json({ error: "Could not analyze the resume. Try again." }, { status: 502 });
  }
}