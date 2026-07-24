-- AlterTable
ALTER TABLE "VerificationLog" ADD COLUMN     "actingOfficerId" TEXT;

-- AddForeignKey
ALTER TABLE "VerificationLog" ADD CONSTRAINT "VerificationLog_actingOfficerId_fkey" FOREIGN KEY ("actingOfficerId") REFERENCES "Officer"("id") ON DELETE SET NULL ON UPDATE CASCADE;
