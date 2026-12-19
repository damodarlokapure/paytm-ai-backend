import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client.ts";
import {
  BASELINE_OLDER_BILLS_COUNT,
  BASELINE_OLDER_BILLS_VALUE,
  INITIAL_CLAIMS,
  INITIAL_COVERAGE_MODULES,
  INITIAL_MERCHANT_PROFILE,
  INITIAL_PURCHASE_BILLS,
} from "../src/data/seedData.js";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Add it to the root .env file.");
}

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: databaseUrl }),
});

const DEMO_MERCHANT_ID = "merchant-demo-ramesh";
const OPENING_BALANCE_ID = "inventory-opening-demo-ramesh";

function parseDemoDate(value) {
  if (!value || value === "Pending") return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Unable to parse demo date: ${value}`);
  }
  return new Date(Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()));
}

function jsonOrNull(value) {
  return value === undefined ? null : JSON.stringify(value);
}

function evidenceType(type) {
  if (type === "photo") return "PHOTO";
  if (type === "bill") return "PURCHASE_BILL";
  return "ADDITIONAL_DOCUMENT";
}

async function upsertEvidence(claim, item, purchaseBillsByNumber) {
  const id = `${claim.id}-${item.id}`;
  const purchaseBill = item.type === "bill"
    ? purchaseBillsByNumber.get(item.label)
    : undefined;
  const data = {
    claimId: claim.id,
    purchaseBillId: purchaseBill?.id ?? null,
    externalId: item.id,
    type: evidenceType(item.type),
    label: item.label ?? null,
    title: item.title,
    meta: item.meta ?? null,
    description: item.meta ?? null,
    tag: item.tag ?? null,
    // Demo assets are remote URLs in evidenceImages.js, retained verbatim as source paths.
    originalFilePath: item.src,
    originalFileName: null,
    originalMimeType: null,
    originalFileSizeBytes: null,
    capturedAt: parseDemoDate(item.meta?.match(/·\s*(.+)$/)?.[1]),
    extractedSummary: item.extractedSummary ?? null,
    extractedDataJson: null,
    correctedDataJson: null,
  };

  await prisma.claimEvidence.upsert({
    where: { id },
    create: { id, ...data },
    update: data,
  });
  return id;
}

async function upsertAnalysis(claim, evidenceIdsByExternalId) {
  const analysis = claim.aiAnalysis;
  if (!analysis) return;

  const id = `${claim.id}-analysis-demo`;
  const data = {
    claimId: claim.id,
    photoObservedText: analysis.photoObserved?.text ?? null,
    photoObservedMerchantText: analysis.photoObserved?.merchantText ?? null,
    photoObservedSourceLabel: analysis.photoObserved?.sourceLabel ?? null,
    merchantReportedText: analysis.merchantReported?.text ?? null,
    merchantReportedMerchantText: analysis.merchantReported?.merchantText ?? null,
    merchantReportedSourceLabel: analysis.merchantReported?.sourceLabel ?? null,
    documentSupportedText: analysis.documentSupported?.text ?? null,
    documentSupportedMerchantText: analysis.documentSupported?.merchantText ?? null,
    documentSupportedSourceLabel: analysis.documentSupported?.sourceLabel ?? null,
    unverifiedText: analysis.unverified?.text ?? null,
    unverifiedSourceLabel: analysis.unverified?.sourceLabel ?? null,
    unverifiedHint: analysis.unverified?.hint ?? null,
    suggestedFollowUp: analysis.suggestedFollowUp ?? null,
    modelName: null,
    analyzedAt: parseDemoDate(claim.submittedDate) ?? new Date(),
  };

  await prisma.claimAnalysis.upsert({
    where: { id },
    create: { id, ...data },
    update: data,
  });

  const categories = [
    ["PHOTO_OBSERVED", analysis.photoObserved?.jumpId],
    ["MERCHANT_REPORTED", analysis.merchantReported?.jumpId],
    ["DOCUMENT_SUPPORTED", analysis.documentSupported?.jumpId],
    ["UNVERIFIED", analysis.unverified?.jumpId],
  ];

  for (const [category, externalId] of categories) {
    const claimEvidenceId = evidenceIdsByExternalId.get(externalId);
    if (!claimEvidenceId) continue;
    const linkId = `${id}-${claimEvidenceId}-${category}`;
    const linkData = { claimAnalysisId: id, claimEvidenceId, category };
    await prisma.claimAnalysisEvidence.upsert({
      where: { id: linkId },
      create: { id: linkId, ...linkData },
      update: linkData,
    });
  }
}

async function seed() {
  const profile = INITIAL_MERCHANT_PROFILE;
  const merchant = await prisma.merchant.upsert({
    where: { id: DEMO_MERCHANT_ID },
    create: {
      id: DEMO_MERCHANT_ID,
      ownerName: profile.ownerName,
      initials: profile.initials,
      businessName: profile.businessName,
      category: profile.category,
      location: profile.location,
      estimatedStockRupees: profile.estimatedStock,
      employees: profile.employees,
      equipment: profile.equipment,
      monthlySalesRupees: profile.monthlySales,
      todaysCollectionsRupees: profile.todaysCollections,
      todaysPaymentsCount: profile.todaysPaymentsCount,
      language: profile.language,
      voiceTranscript: profile.voiceTranscript,
      profileConfirmed: profile.profileConfirmed,
    },
    update: {
      ownerName: profile.ownerName,
      initials: profile.initials,
      businessName: profile.businessName,
      category: profile.category,
      location: profile.location,
      estimatedStockRupees: profile.estimatedStock,
      employees: profile.employees,
      equipment: profile.equipment,
      monthlySalesRupees: profile.monthlySales,
      todaysCollectionsRupees: profile.todaysCollections,
      todaysPaymentsCount: profile.todaysPaymentsCount,
      language: profile.language,
      voiceTranscript: profile.voiceTranscript,
      profileConfirmed: profile.profileConfirmed,
    },
  });

  await prisma.inventoryOpeningBalance.upsert({
    where: { merchantId: merchant.id },
    create: {
      id: OPENING_BALANCE_ID,
      merchantId: merchant.id,
      label: "Opening inventory balance — historical bills aggregate",
      amountRupees: BASELINE_OLDER_BILLS_VALUE,
      historicalBillCount: BASELINE_OLDER_BILLS_COUNT,
      sourceNote: "Aggregate from the frontend historical ledger; individual invoices are not available and have not been fabricated.",
      recordedAt: new Date("2026-12-18T00:00:00.000Z"),
    },
    update: {
      label: "Opening inventory balance — historical bills aggregate",
      amountRupees: BASELINE_OLDER_BILLS_VALUE,
      historicalBillCount: BASELINE_OLDER_BILLS_COUNT,
      sourceNote: "Aggregate from the frontend historical ledger; individual invoices are not available and have not been fabricated.",
      recordedAt: new Date("2026-12-18T00:00:00.000Z"),
    },
  });

  for (const module of INITIAL_COVERAGE_MODULES) {
    const moduleId = `coverage-${module.id}`;
    const moduleData = {
      code: module.id,
      name: module.name,
      subtitle: module.subtitle,
      description: module.description,
      illustrativeCoverRupees: module.illustrativeCover,
      illustrativeStockLimitRupees: module.illustrativeStockLimit ?? null,
      illustrativeAnnualPremiumRupees: module.annualPremium,
      recommended: module.recommended,
      icon: module.icon,
      isIllustrative: true,
    };
    const savedModule = await prisma.coverageModule.upsert({
      where: { code: module.id },
      create: { id: moduleId, ...moduleData },
      update: moduleData,
    });
    const selectionId = `${merchant.id}-${savedModule.id}`;
    const selectionData = {
      merchantId: merchant.id,
      coverageModuleId: savedModule.id,
      selected: module.selected,
      selectedAt: module.selected ? new Date("2026-12-18T00:00:00.000Z") : null,
    };
    await prisma.merchantCoverage.upsert({
      where: {
        merchantId_coverageModuleId: {
          merchantId: selectionData.merchantId,
          coverageModuleId: selectionData.coverageModuleId,
        },
      },
      create: { id: selectionId, ...selectionData },
      update: { selected: selectionData.selected, selectedAt: selectionData.selectedAt },
    });
  }

  const purchaseBillsByNumber = new Map();
  for (const bill of INITIAL_PURCHASE_BILLS) {
    const billData = {
      merchantId: merchant.id,
      externalId: bill.id,
      billNumber: bill.billNumber,
      supplier: bill.supplier,
      purchaseDate: parseDemoDate(bill.billDate),
      itemName: bill.itemName,
      unitLabel: bill.unitLabel,
      quantity: bill.quantity,
      unitPriceRupees: bill.unitPrice,
      totalRupees: bill.total,
      status: bill.status,
      originalFilePath: bill.imageUrl ?? null,
      originalFileName: null,
      originalMimeType: null,
      originalFileSizeBytes: null,
      extractedDataJson: null,
      correctedDataJson: null,
    };
    const savedBill = await prisma.purchaseBill.upsert({
      where: { id: bill.id },
      create: { id: bill.id, ...billData },
      update: billData,
    });
    purchaseBillsByNumber.set(savedBill.billNumber, savedBill);
  }

  for (const demoClaim of INITIAL_CLAIMS) {
    const claimData = {
      claimNumber: demoClaim.id,
      merchantId: merchant.id,
      merchantNameSnapshot: demoClaim.merchantName,
      businessCategorySnapshot: demoClaim.businessCategory,
      locationSnapshot: demoClaim.location,
      stockValueRupees: demoClaim.stockValue,
      employeesLabel: demoClaim.employeesLabel,
      equipmentSnapshot: demoClaim.equipment,
      selectedCoverageSnapshotJson: JSON.stringify(demoClaim.selectedModules),
      incidentType: demoClaim.incidentType,
      submittedAt: parseDemoDate(demoClaim.submittedDate),
      evidenceStatus: demoClaim.evidenceStatus,
      status: demoClaim.status,
      originalDescription: demoClaim.originalDescription,
      aiSummary: demoClaim.aiSummary,
      merchantConfirmedAccuracy: demoClaim.merchantConfirmedAccuracy,
      requestedInfoPrompt: demoClaim.requestedInfoPrompt,
      activeRequestMessage: demoClaim.activeRequestMessage,
    };
    const claim = await prisma.claim.upsert({
      where: { id: demoClaim.id },
      create: { id: demoClaim.id, ...claimData },
      update: claimData,
    });

    const evidenceIdsByExternalId = new Map();
    for (const evidence of demoClaim.evidenceFiles) {
      const evidenceId = await upsertEvidence(claim, evidence, purchaseBillsByNumber);
      evidenceIdsByExternalId.set(evidence.id, evidenceId);
    }

    await upsertAnalysis(demoClaim, evidenceIdsByExternalId);

    for (const [sortOrder, entry] of demoClaim.timeline.entries()) {
      const id = `${claim.id}-timeline-${entry.key}`;
      const timelineData = {
        claimId: claim.id,
        key: entry.key,
        label: entry.label,
        occurredAt: parseDemoDate(entry.date),
        displayDate: entry.date,
        state: entry.state,
        sortOrder,
      };
      await prisma.claimTimeline.upsert({
        where: { id },
        create: { id, ...timelineData },
        update: timelineData,
      });
    }

    for (const note of demoClaim.reviewerNotes ?? []) {
      const noteData = {
        claimId: claim.id,
        actor: note.actor,
        note: note.text,
        displayDate: note.date,
        createdAt: parseDemoDate(note.date) ?? new Date(),
      };
      await prisma.reviewerNote.upsert({
        where: { id: note.id },
        create: { id: note.id, ...noteData },
        update: noteData,
      });
    }

    for (const update of demoClaim.updatesHistory ?? []) {
      const updateData = {
        claimId: claim.id,
        actor: update.actor,
        message: update.message,
        displayDate: update.date,
        createdAt: parseDemoDate(update.date) ?? new Date(),
      };
      await prisma.claimUpdate.upsert({
        where: { id: update.id },
        create: { id: update.id, ...updateData },
        update: updateData,
      });
    }

    if (demoClaim.outcomeRecord) {
      const outcome = demoClaim.outcomeRecord;
      const outcomeData = {
        claimId: claim.id,
        outcomeType: outcome.outcomeType ?? outcome.type ?? "RECORDED",
        summary: outcome.summary,
        reviewerName: outcome.reviewer ?? outcome.reviewerName ?? "Unknown reviewer",
        recordedAt: parseDemoDate(outcome.date) ?? new Date(),
        approvedAmountRupees: outcome.approvedAmountRupees ?? null,
      };
      const { claimId, ...outcomeUpdate } = outcomeData;
      await prisma.reviewOutcome.upsert({
        where: { claimId },
        create: { id: `${claim.id}-review-outcome`, ...outcomeData },
        update: outcomeUpdate,
      });
    }
  }

  const [merchantCount, coverageCount, selectionCount, openingBalanceCount, billCount, claimCount] = await Promise.all([
    prisma.merchant.count({ where: { id: merchant.id } }),
    prisma.coverageModule.count(),
    prisma.merchantCoverage.count({ where: { merchantId: merchant.id } }),
    prisma.inventoryOpeningBalance.count({ where: { merchantId: merchant.id } }),
    prisma.purchaseBill.count({ where: { merchantId: merchant.id } }),
    prisma.claim.count({ where: { merchantId: merchant.id } }),
  ]);

  console.log("BizKavach demo data seeded successfully.");
  console.log(JSON.stringify({ merchantCount, coverageCount, selectionCount, openingBalanceCount, billCount, claimCount }, null, 2));
}

try {
  await prisma.$connect();
  await seed();
} catch (error) {
  console.error("Failed to seed BizKavach demo data:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
