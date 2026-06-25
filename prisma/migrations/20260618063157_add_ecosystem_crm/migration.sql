-- CreateEnum
CREATE TYPE "Priority" AS ENUM ('HIGH', 'MEDIUM', 'LOW');

-- CreateEnum
CREATE TYPE "ContactStatus" AS ENUM ('TO_CONTACT', 'CONTACTED', 'RESPONDED', 'PARTNER', 'NOT_RELEVANT');

-- CreateEnum
CREATE TYPE "OrganizationType" AS ENUM ('UNIVERSITY', 'RESEARCH_CENTER', 'NGO', 'COMMUNITY', 'MEDIA', 'GOVERNMENT', 'COMPANY', 'OTHER');

-- CreateEnum
CREATE TYPE "LinguisticResourceType" AS ENUM ('ORTHOGRAPHY_GUIDE', 'DICTIONARY', 'LEXICON', 'GRAMMAR', 'RESEARCH_PAPER', 'THESIS', 'ARTICLE', 'EDUCATIONAL_MATERIAL', 'CORPUS', 'AUDIO_ARCHIVE', 'OTHER');

-- CreateEnum
CREATE TYPE "ResourceStatus" AS ENUM ('TO_REVIEW', 'VALIDATED', 'REJECTED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "DatasetType" AS ENUM ('TEXT', 'AUDIO', 'PARALLEL_CORPUS', 'SPEECH_CORPUS', 'DICTIONARY', 'ANNOTATED_DATASET', 'OTHER');

-- CreateEnum
CREATE TYPE "Usability" AS ENUM ('HIGH', 'MEDIUM', 'LOW', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "OutreachTargetType" AS ENUM ('PERSON', 'ORGANIZATION');

-- CreateEnum
CREATE TYPE "OutreachChannel" AS ENUM ('EMAIL', 'PHONE', 'WHATSAPP', 'LINKEDIN', 'IN_PERSON', 'OTHER');

-- CreateEnum
CREATE TYPE "ResponseStatus" AS ENUM ('NO_RESPONSE', 'RESPONDED', 'INTERESTED', 'NOT_INTERESTED', 'FOLLOW_UP_NEEDED');

-- CreateEnum
CREATE TYPE "CrmTaskRelatedType" AS ENUM ('PERSON', 'ORGANIZATION', 'RESOURCE', 'DATASET', 'OTHER');

-- CreateEnum
CREATE TYPE "CrmTaskStatus" AS ENUM ('TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ResearchFrequency" AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY');

-- CreateEnum
CREATE TYPE "FindingStatus" AS ENUM ('NEW', 'REVIEWED', 'IMPORTED', 'REJECTED');

-- CreateEnum
CREATE TYPE "DetectedType" AS ENUM ('PERSON', 'ORGANIZATION', 'RESOURCE', 'DATASET', 'FUNDING', 'MEDIA', 'OTHER');

-- CreateTable
CREATE TABLE "PersonResource" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "title" TEXT,
    "role" TEXT,
    "expertise" TEXT,
    "institution" TEXT,
    "country" TEXT,
    "city" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "website" TEXT,
    "linkedin" TEXT,
    "priority" "Priority" NOT NULL DEFAULT 'MEDIUM',
    "status" "ContactStatus" NOT NULL DEFAULT 'TO_CONTACT',
    "sourceUrl" TEXT,
    "sourceNotes" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PersonResource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "OrganizationType" NOT NULL DEFAULT 'OTHER',
    "country" TEXT,
    "city" TEXT,
    "website" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "relevance" TEXT,
    "priority" "Priority" NOT NULL DEFAULT 'MEDIUM',
    "status" "ContactStatus" NOT NULL DEFAULT 'TO_CONTACT',
    "sourceUrl" TEXT,
    "sourceNotes" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LinguisticResource" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" "LinguisticResourceType" NOT NULL DEFAULT 'OTHER',
    "language" TEXT,
    "country" TEXT,
    "author" TEXT,
    "year" INTEGER,
    "source" TEXT,
    "url" TEXT,
    "license" TEXT,
    "relevance" TEXT,
    "status" "ResourceStatus" NOT NULL DEFAULT 'TO_REVIEW',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LinguisticResource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Dataset" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "language" TEXT,
    "type" "DatasetType" NOT NULL DEFAULT 'OTHER',
    "source" TEXT,
    "license" TEXT,
    "url" TEXT,
    "size" TEXT,
    "format" TEXT,
    "usability" "Usability" NOT NULL DEFAULT 'UNKNOWN',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Dataset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutreachLog" (
    "id" TEXT NOT NULL,
    "targetType" "OutreachTargetType" NOT NULL,
    "targetId" TEXT NOT NULL,
    "contactDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "channel" "OutreachChannel" NOT NULL DEFAULT 'EMAIL',
    "subject" TEXT,
    "message" TEXT,
    "responseStatus" "ResponseStatus" NOT NULL DEFAULT 'NO_RESPONSE',
    "nextAction" TEXT,
    "nextFollowUpDate" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OutreachLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CrmTask" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "relatedType" "CrmTaskRelatedType",
    "relatedId" TEXT,
    "priority" "Priority" NOT NULL DEFAULT 'MEDIUM',
    "status" "CrmTaskStatus" NOT NULL DEFAULT 'TODO',
    "dueDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CrmTask_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResearchQuery" (
    "id" TEXT NOT NULL,
    "query" TEXT NOT NULL,
    "category" TEXT,
    "frequency" "ResearchFrequency" NOT NULL DEFAULT 'DAILY',
    "lastRunAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResearchQuery_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResearchFinding" (
    "id" TEXT NOT NULL,
    "queryId" TEXT,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "snippet" TEXT,
    "sourceName" TEXT,
    "detectedType" "DetectedType" NOT NULL DEFAULT 'OTHER',
    "relevanceScore" INTEGER NOT NULL DEFAULT 0,
    "status" "FindingStatus" NOT NULL DEFAULT 'NEW',
    "notes" TEXT,
    "importedType" TEXT,
    "importedId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResearchFinding_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EcosystemSetting" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EcosystemSetting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PersonResource_fullName_key" ON "PersonResource"("fullName");

-- CreateIndex
CREATE INDEX "PersonResource_status_idx" ON "PersonResource"("status");

-- CreateIndex
CREATE INDEX "PersonResource_priority_idx" ON "PersonResource"("priority");

-- CreateIndex
CREATE INDEX "PersonResource_country_idx" ON "PersonResource"("country");

-- CreateIndex
CREATE UNIQUE INDEX "Organization_name_key" ON "Organization"("name");

-- CreateIndex
CREATE INDEX "Organization_status_idx" ON "Organization"("status");

-- CreateIndex
CREATE INDEX "Organization_priority_idx" ON "Organization"("priority");

-- CreateIndex
CREATE INDEX "Organization_type_idx" ON "Organization"("type");

-- CreateIndex
CREATE UNIQUE INDEX "LinguisticResource_title_key" ON "LinguisticResource"("title");

-- CreateIndex
CREATE INDEX "LinguisticResource_status_idx" ON "LinguisticResource"("status");

-- CreateIndex
CREATE INDEX "LinguisticResource_language_idx" ON "LinguisticResource"("language");

-- CreateIndex
CREATE INDEX "LinguisticResource_type_idx" ON "LinguisticResource"("type");

-- CreateIndex
CREATE UNIQUE INDEX "Dataset_name_key" ON "Dataset"("name");

-- CreateIndex
CREATE INDEX "Dataset_usability_idx" ON "Dataset"("usability");

-- CreateIndex
CREATE INDEX "Dataset_language_idx" ON "Dataset"("language");

-- CreateIndex
CREATE INDEX "Dataset_type_idx" ON "Dataset"("type");

-- CreateIndex
CREATE INDEX "OutreachLog_targetType_targetId_idx" ON "OutreachLog"("targetType", "targetId");

-- CreateIndex
CREATE INDEX "OutreachLog_nextFollowUpDate_idx" ON "OutreachLog"("nextFollowUpDate");

-- CreateIndex
CREATE INDEX "OutreachLog_responseStatus_idx" ON "OutreachLog"("responseStatus");

-- CreateIndex
CREATE INDEX "CrmTask_status_idx" ON "CrmTask"("status");

-- CreateIndex
CREATE INDEX "CrmTask_dueDate_idx" ON "CrmTask"("dueDate");

-- CreateIndex
CREATE INDEX "CrmTask_priority_idx" ON "CrmTask"("priority");

-- CreateIndex
CREATE UNIQUE INDEX "ResearchQuery_query_key" ON "ResearchQuery"("query");

-- CreateIndex
CREATE INDEX "ResearchQuery_isActive_idx" ON "ResearchQuery"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "ResearchFinding_url_key" ON "ResearchFinding"("url");

-- CreateIndex
CREATE INDEX "ResearchFinding_status_idx" ON "ResearchFinding"("status");

-- CreateIndex
CREATE INDEX "ResearchFinding_detectedType_idx" ON "ResearchFinding"("detectedType");

-- CreateIndex
CREATE INDEX "ResearchFinding_queryId_idx" ON "ResearchFinding"("queryId");

-- CreateIndex
CREATE UNIQUE INDEX "EcosystemSetting_key_key" ON "EcosystemSetting"("key");

-- AddForeignKey
ALTER TABLE "ResearchFinding" ADD CONSTRAINT "ResearchFinding_queryId_fkey" FOREIGN KEY ("queryId") REFERENCES "ResearchQuery"("id") ON DELETE SET NULL ON UPDATE CASCADE;
