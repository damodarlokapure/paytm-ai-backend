/*
  Warnings:

  - Added the required column `merchantNameSnapshot` to the `Claim` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ClaimAnalysis" ADD COLUMN "unverifiedSourceLabel" TEXT;

-- AlterTable
ALTER TABLE "ClaimEvidence" ADD COLUMN "meta" TEXT;

-- AlterTable
ALTER TABLE "ClaimTimeline" ADD COLUMN "displayDate" TEXT;

-- AlterTable
ALTER TABLE "ClaimUpdate" ADD COLUMN "displayDate" TEXT;

-- AlterTable
ALTER TABLE "ReviewerNote" ADD COLUMN "displayDate" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Claim" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "claimNumber" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
    "merchantNameSnapshot" TEXT NOT NULL,
    "businessCategorySnapshot" TEXT NOT NULL,
    "locationSnapshot" TEXT NOT NULL,
    "stockValueRupees" INTEGER NOT NULL DEFAULT 0,
    "employeesLabel" TEXT,
    "equipmentSnapshot" TEXT,
    "selectedCoverageSnapshotJson" TEXT,
    "incidentType" TEXT NOT NULL,
    "submittedAt" DATETIME,
    "evidenceStatus" TEXT,
    "status" TEXT NOT NULL DEFAULT 'New',
    "originalDescription" TEXT NOT NULL,
    "aiSummary" TEXT,
    "merchantConfirmedAccuracy" BOOLEAN NOT NULL DEFAULT false,
    "requestedInfoPrompt" TEXT,
    "activeRequestMessage" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Claim_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Claim" ("activeRequestMessage", "aiSummary", "businessCategorySnapshot", "claimNumber", "createdAt", "employeesLabel", "equipmentSnapshot", "evidenceStatus", "id", "incidentType", "locationSnapshot", "merchantConfirmedAccuracy", "merchantId", "originalDescription", "requestedInfoPrompt", "selectedCoverageSnapshotJson", "status", "stockValueRupees", "submittedAt", "updatedAt") SELECT "activeRequestMessage", "aiSummary", "businessCategorySnapshot", "claimNumber", "createdAt", "employeesLabel", "equipmentSnapshot", "evidenceStatus", "id", "incidentType", "locationSnapshot", "merchantConfirmedAccuracy", "merchantId", "originalDescription", "requestedInfoPrompt", "selectedCoverageSnapshotJson", "status", "stockValueRupees", "submittedAt", "updatedAt" FROM "Claim";
DROP TABLE "Claim";
ALTER TABLE "new_Claim" RENAME TO "Claim";
CREATE UNIQUE INDEX "Claim_claimNumber_key" ON "Claim"("claimNumber");
CREATE INDEX "Claim_merchantId_idx" ON "Claim"("merchantId");
CREATE INDEX "Claim_status_idx" ON "Claim"("status");
CREATE INDEX "Claim_submittedAt_idx" ON "Claim"("submittedAt");
CREATE INDEX "Claim_merchantId_status_submittedAt_idx" ON "Claim"("merchantId", "status", "submittedAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
