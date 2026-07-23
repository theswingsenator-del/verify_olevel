-- CreateEnum
CREATE TYPE "ExamType" AS ENUM ('WAEC', 'NECO');

-- CreateEnum
CREATE TYPE "ApplicantStatus" AS ENUM ('pending', 'verified', 'failed', 'flagged');

-- CreateEnum
CREATE TYPE "OfficerRole" AS ENUM ('JUNIOR_OFFICER', 'OFFICER', 'SUPERVISOR');

-- CreateTable
CREATE TABLE "Officer" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "OfficerRole" NOT NULL DEFAULT 'OFFICER',
    "avatar" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Officer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamToken" (
    "token" TEXT NOT NULL,
    "type" "ExamType" NOT NULL,
    "year" TEXT NOT NULL,
    "candidateName" TEXT,
    "centerNumber" TEXT,
    "results" JSONB,
    "isUsed" BOOLEAN NOT NULL DEFAULT false,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExamToken_pkey" PRIMARY KEY ("token")
);

-- CreateTable
CREATE TABLE "Applicant" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "appNumber" TEXT NOT NULL,
    "faculty" TEXT,
    "department" TEXT,
    "examType" "ExamType" NOT NULL,
    "year" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "status" "ApplicantStatus" NOT NULL DEFAULT 'pending',
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verifiedAt" TIMESTAMP(3),
    "results" JSONB,
    "failReason" TEXT,
    "officerRefId" TEXT,

    CONSTRAINT "Applicant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationLog" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT,
    "token" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VerificationLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Officer_email_key" ON "Officer"("email");

-- CreateIndex
CREATE INDEX "Applicant_status_idx" ON "Applicant"("status");

-- CreateIndex
CREATE INDEX "Applicant_appNumber_idx" ON "Applicant"("appNumber");

-- CreateIndex
CREATE INDEX "VerificationLog_createdAt_idx" ON "VerificationLog"("createdAt");

-- AddForeignKey
ALTER TABLE "Applicant" ADD CONSTRAINT "Applicant_officerRefId_fkey" FOREIGN KEY ("officerRefId") REFERENCES "Officer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerificationLog" ADD CONSTRAINT "VerificationLog_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "Applicant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
