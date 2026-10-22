-- Supervisor decision workflow, officer account management, and richer audit log.
-- NOTE: not yet applied to any database. Review, then run `prisma migrate deploy`.

-- AlterEnum
ALTER TYPE "ApplicantStatus" ADD VALUE IF NOT EXISTS 'approved';
ALTER TYPE "ApplicantStatus" ADD VALUE IF NOT EXISTS 'rejected';

-- AlterTable
ALTER TABLE "Officer" ADD COLUMN "active" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "VerificationLog" ADD COLUMN "reason" TEXT;
