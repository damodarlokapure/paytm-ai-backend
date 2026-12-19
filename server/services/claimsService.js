import { randomUUID } from "node:crypto";
import { prisma } from "../config/prisma.js";
import {
  attachClaimFileUrls,
  attachEvidenceFileUrl,
  DEFAULT_MERCHANT_ID,
} from "../config/constants.js";
import { HttpError } from "../middleware/httpErrors.js";

const fullClaimInclude = {
  evidence: { orderBy: { createdAt: "asc" } },
  analyses: {
    orderBy: { analyzedAt: "desc" },
    include: {
      evidenceRefs: { include: { evidence: true }, orderBy: { createdAt: "asc" } },
    },
  },
  timeline: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
  reviewerNotes: { orderBy: { createdAt: "asc" } },
  updates: { orderBy: { createdAt: "asc" } },
  reviewOutcome: true,
};

async function getClaimForMerchant(tx, claimId) {
  const claim = await tx.claim.findFirst({
    where: { id: claimId, merchantId: DEFAULT_MERCHANT_ID },
  });
  if (!claim) throw new HttpError(404, "Claim was not found");
  return claim;
}

async function nextTimelineOrder(tx, claimId) {
  const aggregate = await tx.claimTimeline.aggregate({
    where: { claimId },
    _max: { sortOrder: true },
  });
  return (aggregate._max.sortOrder ?? -1) + 1;
}

async function addTimeline(tx, claimId, { key, label, state = "completed", occurredAt = new Date() }) {
  const sortOrder = await nextTimelineOrder(tx, claimId);
  return tx.claimTimeline.create({
    data: {
      claimId,
      key,
      label,
      state,
      sortOrder,
      occurredAt,
      displayDate: occurredAt.toLocaleDateString("en-GB", {
        day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
      }),
    },
  });
}

async function addUpdate(tx, claimId, actor, message) {
  return tx.claimUpdate.create({
    data: {
      claimId,
      actor,
      message,
      displayDate: new Date().toLocaleDateString("en-GB", {
        day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
      }),
    },
  });
}

export async function listMerchantClaims(status) {
  const where = { merchantId: DEFAULT_MERCHANT_ID };
  if (status) where.status = status;
  return prisma.claim.findMany({
    where,
    select: {
      id: true,
      claimNumber: true,
      status: true,
      incidentType: true,
      submittedAt: true,
      createdAt: true,
      updatedAt: true,
      evidenceStatus: true,
      originalDescription: true,
      aiSummary: true,
      merchantConfirmedAccuracy: true,
      activeRequestMessage: true,
      requestedInfoPrompt: true,
    },
    orderBy: [{ submittedAt: "desc" }, { createdAt: "desc" }],
  });
}

export async function getMerchantClaim(claimId) {
  const claim = await prisma.claim.findFirst({
    where: { id: claimId, merchantId: DEFAULT_MERCHANT_ID },
    include: fullClaimInclude,
  });
  if (!claim) throw new HttpError(404, "Claim was not found");
  return attachClaimFileUrls(claim);
}

export async function createMerchantClaim(input) {
  const merchant = await prisma.merchant.findUnique({
    where: { id: DEFAULT_MERCHANT_ID },
    include: {
      coverageSelections: {
        where: { selected: true },
        include: { coverageModule: true },
      },
    },
  });
  if (!merchant) throw new HttpError(404, "Default merchant profile was not found");

  const claimId = `CLM-DRAFT-${randomUUID()}`;
  const selectedCoverage = merchant.coverageSelections.map(({ coverageModule }) => coverageModule.name);
  return prisma.claim.create({
    data: {
      id: claimId,
      claimNumber: claimId,
      merchantId: merchant.id,
      merchantNameSnapshot: merchant.businessName,
      businessCategorySnapshot: merchant.category,
      locationSnapshot: merchant.location,
      stockValueRupees: merchant.estimatedStockRupees,
      employeesLabel: `${merchant.employees} ${merchant.employees === 1 ? "helper" : "helpers"}`,
      equipmentSnapshot: merchant.equipment,
      selectedCoverageSnapshotJson: JSON.stringify(selectedCoverage),
      incidentType: input.incidentType,
      status: "New",
      originalDescription: input.originalDescription,
      merchantConfirmedAccuracy: false,
      evidenceStatus: "No evidence",
    },
    include: fullClaimInclude,
  });
}

export async function updateMerchantDraft(claimId, input) {
  return prisma.$transaction(async (tx) => {
    const claim = await getClaimForMerchant(tx, claimId);
    if (claim.status !== "New" || claim.merchantConfirmedAccuracy) {
      throw new HttpError(409, "Only an unconfirmed draft claim can be edited");
    }
    return tx.claim.update({
      where: { id: claim.id },
      data: input,
      include: fullClaimInclude,
    });
  });
}

async function createEvidence(tx, claim, input) {
  if (input.purchaseBillId) {
    const purchaseBill = await tx.purchaseBill.findFirst({
      where: { id: input.purchaseBillId, merchantId: claim.merchantId },
      select: { id: true },
    });
    if (!purchaseBill) throw new HttpError(400, "purchaseBillId does not reference a bill belonging to this merchant");
  }
  return tx.claimEvidence.create({
    data: {
      claimId: claim.id,
      purchaseBillId: input.purchaseBillId,
      type: input.type,
      label: input.label,
      title: input.title,
      meta: input.meta,
      description: input.description,
      tag: input.tag,
      originalFilePath: input.originalFilePath,
      originalFileName: input.originalFileName,
      originalMimeType: input.originalMimeType,
      originalFileSizeBytes: input.originalFileSizeBytes,
      capturedAt: input.capturedAt,
      extractedSummary: input.extractedSummary,
      extractedDataJson: input.extractedDataJson,
      correctedDataJson: input.correctedDataJson,
    },
  });
}

export async function addMerchantEvidence(claimId, input) {
  const evidence = await prisma.$transaction(async (tx) => {
    const claim = await getClaimForMerchant(tx, claimId);
    if (claim.status === "Completed") throw new HttpError(409, "Evidence cannot be added to a completed claim");
    const created = await createEvidence(tx, claim, input);
    await tx.claim.update({
      where: { id: claim.id },
      data: { evidenceStatus: "Evidence available" },
    });
    await addUpdate(tx, claim.id, "Merchant", `Added evidence: ${created.title}`);
    return created;
  });
  return attachEvidenceFileUrl(evidence);
}

export async function confirmMerchantClaim(claimId) {
  return prisma.$transaction(async (tx) => {
    const claim = await getClaimForMerchant(tx, claimId);
    if (claim.status !== "New") throw new HttpError(409, "Only a draft claim can be confirmed");
    if (claim.merchantConfirmedAccuracy) throw new HttpError(409, "Claim details have already been confirmed");

    const updated = await tx.claim.update({
      where: { id: claim.id },
      data: { merchantConfirmedAccuracy: true },
    });
    await addUpdate(tx, claim.id, "Merchant", "Confirmed that the claim details are accurate.");
    return updated;
  });
}

export async function submitMerchantClaim(claimId) {
  return prisma.$transaction(async (tx) => {
    const claim = await getClaimForMerchant(tx, claimId);
    if (claim.status !== "New") throw new HttpError(409, "Only a draft claim can be submitted");
    if (claim.submittedAt) throw new HttpError(409, "Claim has already been submitted");
    if (!claim.merchantConfirmedAccuracy) {
      throw new HttpError(409, "Confirm claim accuracy before submitting");
    }

    const submittedAt = new Date();
    const updated = await tx.claim.update({
      where: { id: claim.id },
      data: { status: "Under Review", submittedAt },
    });
    const submittedTimeline = await tx.claimTimeline.findFirst({
      where: { claimId: claim.id, key: "submitted" },
    });
    if (submittedTimeline) {
      await tx.claimTimeline.update({
        where: { id: submittedTimeline.id },
        data: { state: "completed", occurredAt: submittedAt },
      });
    } else {
      await addTimeline(tx, claim.id, {
        key: "submitted",
        label: "Claim submitted",
        state: "completed",
        occurredAt: submittedAt,
      });
    }
    const reviewTimeline = await tx.claimTimeline.findFirst({
      where: { claimId: claim.id, key: "sent_for_review" },
    });
    if (reviewTimeline) {
      await tx.claimTimeline.update({
        where: { id: reviewTimeline.id },
        data: { state: "current", occurredAt: submittedAt },
      });
    } else {
      await addTimeline(tx, claim.id, {
        key: "sent_for_review",
        label: "Sent for review",
        state: "current",
        occurredAt: submittedAt,
      });
    }
    await addUpdate(tx, claim.id, "Merchant", `Submitted claim ${claim.claimNumber} for review.`);
    return updated;
  });
}

export async function getMerchantClaimStatus(claimId) {
  const claim = await prisma.claim.findFirst({
    where: { id: claimId, merchantId: DEFAULT_MERCHANT_ID },
    select: {
      id: true,
      claimNumber: true,
      status: true,
      activeRequestMessage: true,
      requestedInfoPrompt: true,
      timeline: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
    },
  });
  if (!claim) throw new HttpError(404, "Claim was not found");
  return {
    id: claim.id,
    claimNumber: claim.claimNumber,
    status: claim.status,
    outstandingInformationRequest: claim.status === "Needs information"
      ? claim.activeRequestMessage || claim.requestedInfoPrompt
      : null,
    timeline: claim.timeline,
  };
}

export async function respondToInformationRequest(claimId, input) {
  const evidence = await prisma.$transaction(async (tx) => {
    const claim = await getClaimForMerchant(tx, claimId);
    if (claim.status !== "Needs information" || !claim.activeRequestMessage) {
      throw new HttpError(409, "There is no outstanding information request for this claim");
    }

    const created = await createEvidence(tx, claim, input);
    const now = new Date();
    await tx.claim.update({
      where: { id: claim.id },
      data: {
        status: "Under Review",
        activeRequestMessage: "",
        evidenceStatus: "Evidence available",
      },
    });
    await tx.claimTimeline.updateMany({
      where: { claimId: claim.id, key: "info_requested", state: "current" },
      data: { state: "completed", occurredAt: now },
    });
    const infoSubmitted = await tx.claimTimeline.findFirst({
      where: { claimId: claim.id, key: "info_submitted" },
    });
    if (infoSubmitted) {
      await tx.claimTimeline.update({
        where: { id: infoSubmitted.id },
        data: { state: "completed", occurredAt: now, displayDate: now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) },
      });
    } else {
      await addTimeline(tx, claim.id, {
        key: "info_submitted",
        label: "Information submitted",
        occurredAt: now,
      });
    }
    await addUpdate(tx, claim.id, "Merchant", `Submitted requested information: ${created.title}.`);
    return created;
  });
  return attachEvidenceFileUrl(evidence);
}
