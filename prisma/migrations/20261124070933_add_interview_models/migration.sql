-- CreateEnum
CREATE TYPE "InterviewMode" AS ENUM ('RESUME', 'ROLE', 'DSA', 'HR');

-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- CreateEnum
CREATE TYPE "SessionStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED', 'ABANDONED');

-- AlterTable
ALTER TABLE "Resume" ADD COLUMN     "indexedAt" TIMESTAMP(3),
ADD COLUMN     "links" JSONB,
ADD COLUMN     "rewritten" JSONB;

-- AlterTable
ALTER TABLE "ResumeAnalysis" ADD COLUMN     "feedback" JSONB;

-- CreateTable
CREATE TABLE "InterviewSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "resumeId" TEXT,
    "mode" "InterviewMode" NOT NULL,
    "role" TEXT,
    "difficulty" "Difficulty",
    "totalQuestions" INTEGER NOT NULL DEFAULT 8,
    "status" "SessionStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),
    "overallscore" INTEGER,
    "summary" TEXT,
    "strengths" TEXT[],
    "improvements" TEXT[],
    "domainScores" JSONB,

    CONSTRAINT "InterviewSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interviewQuestion" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "phase" TEXT,
    "topic" TEXT,
    "question" TEXT NOT NULL,
    "expectedAnswer" TEXT,
    "sourceIds" TEXT[],
    "answer" TEXT,
    "answeredAt" TIMESTAMP(3),
    "score" INTEGER,
    "feedback" TEXT,
    "missedPoint" TEXT[],
    "voiceMetrices" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "interviewQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "InterviewSession_userId_startedAt_idx" ON "InterviewSession"("userId", "startedAt");

-- CreateIndex
CREATE INDEX "interviewQuestion_sessionId_idx" ON "interviewQuestion"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "interviewQuestion_sessionId_order_key" ON "interviewQuestion"("sessionId", "order");

-- AddForeignKey
ALTER TABLE "InterviewSession" ADD CONSTRAINT "InterviewSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InterviewSession" ADD CONSTRAINT "InterviewSession_resumeId_fkey" FOREIGN KEY ("resumeId") REFERENCES "Resume"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interviewQuestion" ADD CONSTRAINT "interviewQuestion_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "InterviewSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
