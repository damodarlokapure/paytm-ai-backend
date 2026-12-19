import { prisma } from "../config/prisma.js";
import { attachClaimFileUrls } from "../config/constants.js";
import { HttpError } from "../middleware/httpErrors.js";

const fullClaimInclude = {
  merchant: {
    select: {
      id: true,
      ownerName: true,
      businessName: true,
      category: true,
      location: true,
    },
  },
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

async function getClaim(tx, claimId) {
  const claim = await tx.claim.findUnique({ where: { id: claimId } });
  if (!claim) throw new HttpError(404, "Claim was not found");
  return claim;
}

async function addTimeline(tx, claimId, { key, label, state = "completed", occurredAt = new Date() }) {
  const max = await tx.claimTimeline.aggregate({ where: { claimId }, _max: { sortOrder: true } });
  return tx.claimTimeline.create({
    data: {
      claimId,
      key,
      label,
      state,
      occurredAt,
      sortOrder: (max._max.sortOrder ?? -1) + 1,
      displayDate: occurredAt.toLocaleDateString("en-GB", {
        day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
      }),
    },
  });
}

async function completePendingTimeline(tx, claimId, key, label, state, occurredAt) {
  const pending = await tx.claimTimeline.findFirst({
    where: { claimId, key, state: "pending" },
    orderBy: { sortOrder: "asc" },
  });
  if (!pending) {
    return addTimeline(tx, claimId, { key, label, state, occurredAt });
  }
  return tx.claimTimeline.update({
    where: { id: pending.id },
    data: {
      label,
      state,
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

function ensureSubmitted(claim) {
  if (!claim.submittedAt) throw new HttpError(409, "Reviewer actions require a submitted claim");
}

export async function listReviewerClaims(status) {
  const [claims, grouped] = await Promise.all([
    prisma.claim.findMany({
      where: status ? { status } : undefined,
      select: {
        id: true,
        claimNumber: true,
        merchantNameSnapshot: true,
        businessCategorySnapshot: true,
        locationSnapshot: true,
        incidentType: true,
        submittedAt: true,
        status: true,
        evidenceStatus: true,
        aiSummary: true,
        merchantConfirmedAccuracy: true,
        activeRequestMessage: true,
        _count: { select: { evidence: true } },
      },
      orderBy: [{ submittedAt: "desc" }, { createdAt: "desc" }],
    }),
    prisma.claim.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  return {
    claims,
    queueCounts: Object.fromEntries(grouped.map(({ status: claimStatus, _count }) => [claimStatus, _count._all])),
  };
}

export async function getReviewerClaim(claimId) {
  const claim = await prisma.claim.findUnique({ where: { id: claimId }, include: fullClaimInclude });
  if (!claim) throw new HttpError(404, "Claim was not found");
  return attachClaimFileUrls(claim);
}

export async function createReviewerNote(claimId, { reviewerName, note }) {
  return prisma.$transaction(async (tx) => {
    const claim = await getClaim(tx, claimId);
    ensureSubmitted(claim);
    const created = await tx.reviewerNote.create({
      data: {
        claimId: claim.id,
        actor: `${reviewerName} (Reviewer)`,
        note,
        displayDate: new Date().toLocaleDateString("en-GB", {
          day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
        }),
      },
    });
    await addUpdate(tx, claim.id, `${reviewerName} (Reviewer)`, `Reviewer note added: "${note}"`);
    return created;
  });
}

export async function requestClaimInformation(claimId, { reviewerName, message }) {
  return prisma.$transaction(async (tx) => {
    const claim = await getClaim(tx, claimId);
    ensureSubmitted(claim);
    if (!["New", "Under Review"].includes(claim.status)) {
      throw new HttpError(409, "Information can only be requested for a new or under-review claim");
    }

    const now = new Date();
    const updated = await tx.claim.update({
      where: { id: claim.id },
      data: {
        status: "Needs information",
        requestedInfoPrompt: message,
        activeRequestMessage: message,
      },
    });
    await tx.claimTimeline.updateMany({
      where: { claimId: claim.id, key: "sent_for_review", state: { in: ["current", "pending"] } },
      data: { state: "completed", occurredAt: now },
    });
    await completePendingTimeline(tx, claim.id, "info_requested", "Additional information requested", "current", now);
    await addUpdate(tx, claim.id, `${reviewerName} (Reviewer)`, message);
    return updated;
  });
}

export async function markClaimUnderReview(claimId, reviewerName) {
  return prisma.$transaction(async (tx) => {
    const claim = await getClaim(tx, claimId);
    ensureSubmitted(claim);
    if (claim.status !== "New") {
      throw new HttpError(409, "Only a submitted new claim can be marked under review");
    }

    const now = new Date();
    const updated = await tx.claim.update({
      where: { id: claim.id },
      data: { status: "Under Review" },
    });
    const sentForReview = await tx.claimTimeline.findFirst({
      where: { claimId: claim.id, key: "sent_for_review" },
    });
    if (sentForReview && sentForReview.state !== "completed") {
      await tx.claimTimeline.update({
        where: { id: sentForReview.id },
        data: {
          state: "completed",
          occurredAt: now,
          displayDate: now.toLocaleDateString("en-GB", {
            day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
          }),
        },
      });
    } else if (!sentForReview) {
      await completePendingTimeline(tx, claim.id, "sent_for_review", "Sent for review", "completed", now);
    }
    await addUpdate(tx, claim.id, `${reviewerName} (Reviewer)`, "Claim marked as Under Review.");
    return updated;
  });
}

export async function recordReviewerOutcome(claimId, { reviewerName, outcomeType, summary }) {
  return prisma.$transaction(async (tx) => {
    const claim = await getClaim(tx, claimId);
    ensureSubmitted(claim);
    if (claim.status !== "Under Review") {
      throw new HttpError(409, "A prototype review outcome can only be recorded for an active review");
    }
    if (claim.reviewOutcome) throw new HttpError(409, "A review outcome has already been recorded");

    const now = new Date();
    const statusByOutcome = {
      FORWARDED_TO_INSURER: "Referred to insurer",
      REVIEWER_REVIEW_COMPLETE: "Reviewer review complete",
    };
    const status = statusByOutcome[outcomeType];
    const outcome = await tx.reviewOutcome.create({
      data: {
        claimId: claim.id,
        outcomeType,
        summary,
        reviewerName,
        recordedAt: now,
      },
    });
    await tx.claim.update({ where: { id: claim.id }, data: { status } });
    await completePendingTimeline(
      tx,
      claim.id,
      "outcome_recorded",
      "Reviewer record added (not an insurer decision)",
      "completed",
      now,
    );
    await addUpdate(
      tx,
      claim.id,
      `${reviewerName} (Reviewer)`,
      `Prototype reviewer record (${outcomeType}): ${summary}. This is not an insurer decision.`,
    );
    return outcome;
  });
}
