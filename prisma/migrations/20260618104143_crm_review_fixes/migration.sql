-- DropIndex
DROP INDEX "Dataset_name_key";

-- DropIndex
DROP INDEX "LinguisticResource_title_key";

-- DropIndex
DROP INDEX "Organization_name_key";

-- DropIndex
DROP INDEX "PersonResource_fullName_key";

-- DropIndex
DROP INDEX "ResearchFinding_status_idx";

-- CreateIndex
CREATE INDEX "OutreachLog_contactDate_idx" ON "OutreachLog"("contactDate");

-- CreateIndex
CREATE INDEX "ResearchFinding_status_createdAt_idx" ON "ResearchFinding"("status", "createdAt");
