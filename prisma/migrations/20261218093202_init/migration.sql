-- CreateTable
CREATE TABLE "Merchant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ownerName" TEXT NOT NULL,
    "initials" TEXT,
    "businessName" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "estimatedStockRupees" INTEGER NOT NULL DEFAULT 0,
    "employees" INTEGER NOT NULL DEFAULT 0,
    "equipment" TEXT NOT NULL DEFAULT '',
    "monthlySalesRupees" INTEGER NOT NULL DEFAULT 0,
    "todaysCollectionsRupees" INTEGER NOT NULL DEFAULT 0,
    "todaysPaymentsCount" INTEGER NOT NULL DEFAULT 0,
    "language" TEXT NOT NULL DEFAULT 'en',
    "voiceTranscript" TEXT,
    "profileConfirmed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "InventoryOpeningBalance" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "merchantId" TEXT NOT NULL,
    "label" TEXT NOT NULL DEFAULT 'Opening inventory balance',
    "amountRupees" INTEGER NOT NULL,
    "historicalBillCount" INTEGER NOT NULL,
    "sourceNote" TEXT NOT NULL DEFAULT 'Aggregate of historical bills; individual invoices are not available',
    "recordedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "InventoryOpeningBalance_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CoverageModule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "illustrativeCoverRupees" INTEGER NOT NULL DEFAULT 0,
    "illustrativeStockLimitRupees" INTEGER,
    "illustrativeAnnualPremiumRupees" INTEGER NOT NULL DEFAULT 0,
    "recommended" BOOLEAN NOT NULL DEFAULT false,
    "icon" TEXT,
    "isIllustrative" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "MerchantCoverage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "merchantId" TEXT NOT NULL,
    "coverageModuleId" TEXT NOT NULL,
    "selected" BOOLEAN NOT NULL DEFAULT false,
    "selectedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MerchantCoverage_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MerchantCoverage_coverageModuleId_fkey" FOREIGN KEY ("coverageModuleId") REFERENCES "CoverageModule" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PurchaseBill" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "merchantId" TEXT NOT NULL,
    "externalId" TEXT,
    "billNumber" TEXT NOT NULL,
    "supplier" TEXT NOT NULL,
    "purchaseDate" DATETIME,
    "itemName" TEXT NOT NULL,
    "unitLabel" TEXT,
    "quantity" REAL NOT NULL DEFAULT 1,
    "unitPriceRupees" INTEGER NOT NULL DEFAULT 0,
    "totalRupees" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'Confirmed',
    "originalFilePath" TEXT,
    "originalFileName" TEXT,
    "originalMimeType" TEXT,
    "originalFileSizeBytes" INTEGER,
    "extractedDataJson" TEXT,
    "correctedDataJson" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PurchaseBill_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Claim" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "claimNumber" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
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

-- CreateTable
CREATE TABLE "ClaimEvidence" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "claimId" TEXT NOT NULL,
    "purchaseBillId" TEXT,
    "externalId" TEXT,
    "type" TEXT NOT NULL,
    "label" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "tag" TEXT,
    "originalFilePath" TEXT NOT NULL,
    "originalFileName" TEXT,
    "originalMimeType" TEXT,
    "originalFileSizeBytes" INTEGER,
    "capturedAt" DATETIME,
    "extractedSummary" TEXT,
    "extractedDataJson" TEXT,
    "correctedDataJson" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ClaimEvidence_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "Claim" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ClaimEvidence_purchaseBillId_fkey" FOREIGN KEY ("purchaseBillId") REFERENCES "PurchaseBill" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ClaimAnalysis" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "claimId" TEXT NOT NULL,
    "photoObservedText" TEXT,
    "photoObservedMerchantText" TEXT,
    "photoObservedSourceLabel" TEXT,
    "merchantReportedText" TEXT,
    "merchantReportedMerchantText" TEXT,
    "merchantReportedSourceLabel" TEXT,
    "documentSupportedText" TEXT,
    "documentSupportedMerchantText" TEXT,
    "documentSupportedSourceLabel" TEXT,
    "unverifiedText" TEXT,
    "unverifiedHint" TEXT,
    "suggestedFollowUp" TEXT,
    "modelName" TEXT,
    "analyzedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ClaimAnalysis_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "Claim" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ClaimAnalysisEvidence" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "claimAnalysisId" TEXT NOT NULL,
    "claimEvidenceId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ClaimAnalysisEvidence_claimAnalysisId_fkey" FOREIGN KEY ("claimAnalysisId") REFERENCES "ClaimAnalysis" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ClaimAnalysisEvidence_claimEvidenceId_fkey" FOREIGN KEY ("claimEvidenceId") REFERENCES "ClaimEvidence" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ClaimTimeline" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "claimId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "occurredAt" DATETIME,
    "state" TEXT NOT NULL DEFAULT 'pending',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ClaimTimeline_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "Claim" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ReviewerNote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "claimId" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ReviewerNote_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "Claim" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ClaimUpdate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "claimId" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ClaimUpdate_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "Claim" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ReviewOutcome" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "claimId" TEXT NOT NULL,
    "outcomeType" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "reviewerName" TEXT NOT NULL,
    "recordedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedAmountRupees" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ReviewOutcome_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "Claim" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Merchant_businessName_idx" ON "Merchant"("businessName");

-- CreateIndex
CREATE UNIQUE INDEX "InventoryOpeningBalance_merchantId_key" ON "InventoryOpeningBalance"("merchantId");

-- CreateIndex
CREATE UNIQUE INDEX "CoverageModule_code_key" ON "CoverageModule"("code");

-- CreateIndex
CREATE INDEX "MerchantCoverage_coverageModuleId_idx" ON "MerchantCoverage"("coverageModuleId");

-- CreateIndex
CREATE UNIQUE INDEX "MerchantCoverage_merchantId_coverageModuleId_key" ON "MerchantCoverage"("merchantId", "coverageModuleId");

-- CreateIndex
CREATE UNIQUE INDEX "PurchaseBill_externalId_key" ON "PurchaseBill"("externalId");

-- CreateIndex
CREATE INDEX "PurchaseBill_merchantId_idx" ON "PurchaseBill"("merchantId");

-- CreateIndex
CREATE INDEX "PurchaseBill_purchaseDate_idx" ON "PurchaseBill"("purchaseDate");

-- CreateIndex
CREATE UNIQUE INDEX "Claim_claimNumber_key" ON "Claim"("claimNumber");

-- CreateIndex
CREATE INDEX "Claim_merchantId_idx" ON "Claim"("merchantId");

-- CreateIndex
CREATE INDEX "Claim_status_idx" ON "Claim"("status");

-- CreateIndex
CREATE INDEX "Claim_submittedAt_idx" ON "Claim"("submittedAt");

-- CreateIndex
CREATE INDEX "Claim_merchantId_status_submittedAt_idx" ON "Claim"("merchantId", "status", "submittedAt");

-- CreateIndex
CREATE INDEX "ClaimEvidence_claimId_idx" ON "ClaimEvidence"("claimId");

-- CreateIndex
CREATE INDEX "ClaimEvidence_purchaseBillId_idx" ON "ClaimEvidence"("purchaseBillId");

-- CreateIndex
CREATE INDEX "ClaimEvidence_type_idx" ON "ClaimEvidence"("type");

-- CreateIndex
CREATE UNIQUE INDEX "ClaimEvidence_claimId_externalId_key" ON "ClaimEvidence"("claimId", "externalId");

-- CreateIndex
CREATE INDEX "ClaimAnalysis_claimId_analyzedAt_idx" ON "ClaimAnalysis"("claimId", "analyzedAt");

-- CreateIndex
CREATE INDEX "ClaimAnalysisEvidence_claimEvidenceId_idx" ON "ClaimAnalysisEvidence"("claimEvidenceId");

-- CreateIndex
CREATE UNIQUE INDEX "ClaimAnalysisEvidence_claimAnalysisId_claimEvidenceId_category_key" ON "ClaimAnalysisEvidence"("claimAnalysisId", "claimEvidenceId", "category");

-- CreateIndex
CREATE INDEX "ClaimTimeline_claimId_sortOrder_idx" ON "ClaimTimeline"("claimId", "sortOrder");

-- CreateIndex
CREATE INDEX "ReviewerNote_claimId_createdAt_idx" ON "ReviewerNote"("claimId", "createdAt");

-- CreateIndex
CREATE INDEX "ClaimUpdate_claimId_createdAt_idx" ON "ClaimUpdate"("claimId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ReviewOutcome_claimId_key" ON "ReviewOutcome"("claimId");
