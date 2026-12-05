-- AlterTable
ALTER TABLE "Contributor" ADD COLUMN     "consentVersion" TEXT,
ADD COLUMN     "consentedAt" TIMESTAMP(3);
