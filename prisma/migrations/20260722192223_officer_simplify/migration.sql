/*
  Warnings:

  - You are about to drop the column `email` on the `Officer` table. All the data in the column will be lost.
  - Changed the type of `role` on the `Officer` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropIndex
DROP INDEX "Officer_email_key";

-- AlterTable
ALTER TABLE "Officer" DROP COLUMN "email",
DROP COLUMN "role",
ADD COLUMN     "role" TEXT NOT NULL;

-- DropEnum
DROP TYPE "OfficerRole";
