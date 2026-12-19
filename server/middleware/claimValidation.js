import { HttpError } from "./httpErrors.js";
import { validateClaimFileForType } from "./upload.js";

const INCIDENT_TYPES = new Set(["Water Damage", "Fire", "Theft", "Equipment Damage", "Other"]);
const EVIDENCE_TYPES = new Set(["PHOTO", "PURCHASE_BILL", "ADDITIONAL_DOCUMENT"]);
const OUTCOME_TYPES = new Set(["FORWARDED_TO_INSURER", "REVIEWER_REVIEW_COMPLETE"]);
const MAX_TEXT = 10000;

function requireObject(value, label = "Request body") {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, `${label} must be a JSON object`);
  }
}

function requireText(value, field, max = MAX_TEXT) {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(400, `${field} must be a non-empty string`);
  }
  if (value.trim().length > max) throw new HttpError(400, `${field} must be at most ${max} characters`);
  return value.trim();
}

function rejectUnknownFields(body, allowed) {
  const unknownFields = Object.keys(body).filter((field) => !allowed.has(field));
  if (unknownFields.length) {
    throw new HttpError(400, "Request contains unsupported fields", { fields: unknownFields });
  }
}

export function validateClaimId(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(value)) {
    throw new HttpError(400, "Claim ID has an invalid format");
  }
  return value;
}

export function validateClaimIdParam(request, _response, next) {
  validateClaimId(request.params.id);
  next();
}

export function validateClaimListStatus(value) {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !value.trim() || value.length > 50) {
    throw new HttpError(400, "status filter must be a non-empty string of at most 50 characters");
  }
  return value.trim();
}

export function validateNewClaim(body) {
  requireObject(body);
  rejectUnknownFields(body, new Set(["incidentType", "originalDescription"]));
  if (!INCIDENT_TYPES.has(body.incidentType)) {
    throw new HttpError(400, "incidentType must be one of the supported incident types", {
      allowed: [...INCIDENT_TYPES],
    });
  }
  return {
    incidentType: body.incidentType,
    originalDescription: requireText(body.originalDescription, "originalDescription"),
  };
}

export function validateClaimDraftUpdate(body) {
  requireObject(body);
  rejectUnknownFields(body, new Set(["incidentType", "originalDescription", "aiSummary"]));
  if (Object.keys(body).length === 0) throw new HttpError(400, "Provide draft claim fields to update");
  if (body.incidentType !== undefined && !INCIDENT_TYPES.has(body.incidentType)) {
    throw new HttpError(400, "incidentType must be one of the supported incident types", {
      allowed: [...INCIDENT_TYPES],
    });
  }
  return {
    ...(body.incidentType !== undefined ? { incidentType: body.incidentType } : {}),
    ...(body.originalDescription !== undefined
      ? { originalDescription: requireText(body.originalDescription, "originalDescription") }
      : {}),
    ...(body.aiSummary !== undefined
      ? { aiSummary: body.aiSummary === null ? null : requireText(body.aiSummary, "aiSummary") }
      : {}),
  };
}

function normalizeMultipartEvidenceBody(body) {
  const optionalEmptyToUndefined = [
    "label", "meta", "description", "tag", "capturedAt", "extractedSummary",
    "extractedDataJson", "correctedDataJson", "purchaseBillId",
    "originalFileName", "originalMimeType", "originalFileSizeBytes", "originalFilePath",
  ];
  const next = { ...body };
  for (const field of optionalEmptyToUndefined) {
    if (next[field] === "") {
      next[field] = undefined;
    }
  }
  if (typeof next.originalFileSizeBytes === "string" && /^\d+$/.test(next.originalFileSizeBytes.trim())) {
    const parsed = Number(next.originalFileSizeBytes.trim());
    if (Number.isSafeInteger(parsed)) {
      next.originalFileSizeBytes = parsed;
    }
  }
  return next;
}

export function validateEvidence(body, { documentResponse = false, uploadedFile = null, isMultipart = false } = {}) {
  requireObject(body);
  const allowedFields = new Set([
    "type", "label", "title", "meta", "description", "tag", "originalFilePath",
    "originalFileName", "originalMimeType", "originalFileSizeBytes", "capturedAt",
    "extractedSummary", "extractedDataJson", "correctedDataJson", "purchaseBillId",
  ]);
  rejectUnknownFields(body, allowedFields);

  const normalized = isMultipart ? normalizeMultipartEvidenceBody(body) : body;
  const effectiveType =
    normalized.type === undefined && uploadedFile && documentResponse
      ? "ADDITIONAL_DOCUMENT"
      : normalized.type;

  if (!EVIDENCE_TYPES.has(effectiveType)) {
    throw new HttpError(400, "type must be PHOTO, PURCHASE_BILL, or ADDITIONAL_DOCUMENT");
  }
  if (documentResponse && effectiveType === "PHOTO") {
    throw new HttpError(400, "A response to an information request must be a bill or additional document");
  }
  if (uploadedFile) {
    validateClaimFileForType(uploadedFile, effectiveType);
  }

  const originalFilePath = uploadedFile
    ? uploadedFile.originalFilePath
    : requireText(normalized.originalFilePath, "originalFilePath", 2048);

  const effectiveTitle =
    uploadedFile && normalized.title === undefined
      ? uploadedFile.originalFileName
      : requireText(normalized.title, "title", 240);

  const data = {
    type: effectiveType,
    label: normalized.label === undefined || normalized.label === null
      ? null
      : requireText(normalized.label, "label", 160),
    title: effectiveTitle,
    meta: normalized.meta === undefined || normalized.meta === null
      ? null
      : requireText(normalized.meta, "meta", 1000),
    description: normalized.description === undefined || normalized.description === null
      ? null
      : requireText(normalized.description, "description", 2000),
    tag: normalized.tag === undefined || normalized.tag === null
      ? null
      : requireText(normalized.tag, "tag", 100),
    originalFilePath,
    originalFileName: uploadedFile
      ? uploadedFile.originalFileName
      : normalized.originalFileName === undefined || normalized.originalFileName === null
        ? null
        : requireText(normalized.originalFileName, "originalFileName", 255),
    originalMimeType: uploadedFile
      ? uploadedFile.originalMimeType
      : normalized.originalMimeType === undefined || normalized.originalMimeType === null
        ? null
        : requireText(normalized.originalMimeType, "originalMimeType", 120),
    originalFileSizeBytes: uploadedFile
      ? uploadedFile.originalFileSizeBytes
      : normalized.originalFileSizeBytes ?? null,
    capturedAt: normalized.capturedAt ? new Date(normalized.capturedAt) : null,
    extractedSummary: normalized.extractedSummary === undefined || normalized.extractedSummary === null
      ? null
      : requireText(normalized.extractedSummary, "extractedSummary", 2000),
    extractedDataJson: normalized.extractedDataJson ?? null,
    correctedDataJson: normalized.correctedDataJson ?? null,
    purchaseBillId: normalized.purchaseBillId ?? null,
  };

  if (data.originalFileSizeBytes !== null && (!Number.isSafeInteger(data.originalFileSizeBytes) || data.originalFileSizeBytes < 0)) {
    throw new HttpError(400, "originalFileSizeBytes must be a non-negative integer");
  }
  if (normalized.capturedAt !== undefined && normalized.capturedAt !== null &&
      (typeof normalized.capturedAt !== "string" || Number.isNaN(data.capturedAt.getTime()))) {
    throw new HttpError(400, "capturedAt must be a valid ISO date-time string");
  }
  for (const field of ["extractedDataJson", "correctedDataJson"]) {
    if (data[field] !== null && typeof data[field] !== "string") {
      throw new HttpError(400, `${field} must be a JSON string or null`);
    }
  }
  if (data.purchaseBillId !== null && (typeof data.purchaseBillId !== "string" || !data.purchaseBillId.trim())) {
    throw new HttpError(400, "purchaseBillId must be a non-empty string or null");
  }
  return data;
}

export function validateConfirmation(body) {
  requireObject(body);
  rejectUnknownFields(body, new Set(["confirmed"]));
  if (body.confirmed !== true) throw new HttpError(400, "confirmed must be true to confirm claim accuracy");
}

export function validateInformationRequest(body) {
  requireObject(body);
  rejectUnknownFields(body, new Set(["message", "reviewerName"]));
  return {
    message: requireText(body.message, "message", 2000),
    reviewerName: body.reviewerName === undefined
      ? "Reviewer Desk"
      : requireText(body.reviewerName, "reviewerName", 120),
  };
}

export function validateReviewerActor(body) {
  if (body === undefined) return "Reviewer Desk";
  requireObject(body);
  rejectUnknownFields(body, new Set(["reviewerName"]));
  return body.reviewerName === undefined
    ? "Reviewer Desk"
    : requireText(body.reviewerName, "reviewerName", 120);
}

export function validateReviewerNote(body) {
  requireObject(body);
  rejectUnknownFields(body, new Set(["reviewerName", "note"]));
  return {
    reviewerName: requireText(body.reviewerName, "reviewerName", 120),
    note: requireText(body.note, "note", 4000),
  };
}

export function validateReviewOutcome(body) {
  requireObject(body);
  rejectUnknownFields(body, new Set(["reviewerName", "outcomeType", "summary"]));
  if (!OUTCOME_TYPES.has(body.outcomeType)) {
    throw new HttpError(400, "outcomeType must be a permitted prototype review outcome", {
      allowed: [...OUTCOME_TYPES],
    });
  }
  return {
    reviewerName: requireText(body.reviewerName, "reviewerName", 120),
    outcomeType: body.outcomeType,
    summary: requireText(body.summary, "summary", 4000),
  };
}
