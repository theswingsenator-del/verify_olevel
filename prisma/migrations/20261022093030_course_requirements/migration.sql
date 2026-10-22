-- AlterTable
ALTER TABLE "Applicant" ADD COLUMN     "courseRequirementId" TEXT,
ADD COLUMN     "meetsRequirement" BOOLEAN,
ADD COLUMN     "requirementDetail" JSONB;

-- CreateTable
CREATE TABLE "CourseRequirement" (
    "id" TEXT NOT NULL,
    "courseName" TEXT NOT NULL,
    "compulsorySubjects" TEXT[],
    "optionalSubjects" TEXT[],
    "optionalCount" INTEGER NOT NULL DEFAULT 0,
    "minCredits" INTEGER NOT NULL DEFAULT 5,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "updatedByOfficerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CourseRequirement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CourseRequirement_courseName_key" ON "CourseRequirement"("courseName");

-- CreateIndex
CREATE INDEX "CourseRequirement_active_idx" ON "CourseRequirement"("active");

-- CreateIndex
CREATE INDEX "Applicant_courseRequirementId_idx" ON "Applicant"("courseRequirementId");

-- AddForeignKey
ALTER TABLE "Applicant" ADD CONSTRAINT "Applicant_courseRequirementId_fkey" FOREIGN KEY ("courseRequirementId") REFERENCES "CourseRequirement"("id") ON DELETE SET NULL ON UPDATE CASCADE;
