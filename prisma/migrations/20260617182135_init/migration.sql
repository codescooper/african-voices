-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('FEMALE', 'MALE', 'OTHER', 'UNDISCLOSED');

-- CreateEnum
CREATE TYPE "AgeRange" AS ENUM ('UNDER_18', 'AGE_18_25', 'AGE_26_40', 'AGE_41_60', 'OVER_60');

-- CreateTable
CREATE TABLE "Contributor" (
    "id" TEXT NOT NULL,
    "pseudonym" TEXT NOT NULL,
    "ageRange" "AgeRange" NOT NULL,
    "gender" "Gender" NOT NULL,
    "country" TEXT NOT NULL,
    "region" TEXT,
    "nativeLanguage" TEXT NOT NULL,
    "consent" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Contributor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Prompt" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Prompt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Recording" (
    "id" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "transcript" TEXT,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "durationMs" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "contributorId" TEXT NOT NULL,
    "promptId" TEXT,

    CONSTRAINT "Recording_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Contributor_country_idx" ON "Contributor"("country");

-- CreateIndex
CREATE INDEX "Contributor_nativeLanguage_idx" ON "Contributor"("nativeLanguage");

-- CreateIndex
CREATE INDEX "Recording_language_idx" ON "Recording"("language");

-- CreateIndex
CREATE INDEX "Recording_contributorId_idx" ON "Recording"("contributorId");

-- AddForeignKey
ALTER TABLE "Recording" ADD CONSTRAINT "Recording_contributorId_fkey" FOREIGN KEY ("contributorId") REFERENCES "Contributor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recording" ADD CONSTRAINT "Recording_promptId_fkey" FOREIGN KEY ("promptId") REFERENCES "Prompt"("id") ON DELETE SET NULL ON UPDATE CASCADE;
