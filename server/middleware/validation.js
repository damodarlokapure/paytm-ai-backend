import { HttpError } from "./httpErrors.js";

const PROFILE_FIELDS = {
  businessName: { type: "string", max: 120 },
  category: { type: "string", max: 80 },
  location: { type: "string", max: 160 },
  estimatedStock: { type: "integer", min: 0 },
  employees: { type: "integer", min: 0 },
  equipment: { type: "string", max: 240 },
  monthlySales: { type: "integer", min: 0 },
  language: { type: "string", max: 16 },
  voiceTranscript: { type: "nullableString", max: 4000 },
  profileConfirmed: { type: "boolean" },
};

function requireObject(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, `${label} must be a JSON object`);
  }
}

function validateString(value, field, max) {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(400, `${field} must be a non-empty string`);
  }
  if (value.trim().length > max) {
    throw new HttpError(400, `${field} must be at most ${max} characters`);
  }
}

function validateNonNegativeInteger(value, field) {
  if (!Number.isSafeInteger(value) || value < 0) {
    const qualifier = /Rupees|Stock|Sales|Collections/i.test(field)
      ? " (whole integer rupees for monetary values)"
      : "";
    throw new HttpError(400, `${field} must be a non-negative integer${qualifier}`);
  }
}

export function validateProfileUpdate(body) {
  requireObject(body, "Request body");
  const keys = Object.keys(body);
  if (keys.length === 0) throw new HttpError(400, "Provide at least one profile field to update");

  const unknownFields = keys.filter((key) => !PROFILE_FIELDS[key]);
  if (unknownFields.length) {
    throw new HttpError(400, "Request contains unsupported profile fields", { fields: unknownFields });
  }

  for (const [field, value] of Object.entries(body)) {
    const definition = PROFILE_FIELDS[field];
    if (definition.type === "string") validateString(value, field, definition.max);
    if (definition.type === "integer") validateNonNegativeInteger(value, field);
    if (definition.type === "boolean" && typeof value !== "boolean") {
      throw new HttpError(400, `${field} must be a boolean`);
    }
    if (definition.type === "nullableString" && value !== null) {
      if (typeof value !== "string") {
        throw new HttpError(400, `${field} must be a string or null`);
      }
      if (value.trim().length > definition.max) {
        throw new HttpError(400, `${field} must be at most ${definition.max} characters`);
      }
    }
  }

  return Object.fromEntries(
    Object.entries(body).map(([field, value]) => [
      field,
      typeof value === "string" ? value.trim() : value,
    ]),
  );
}

export function validateCoverageUpdate(body) {
  requireObject(body, "Request body");
  if (!Array.isArray(body.selectedModuleIds)) {
    throw new HttpError(400, "selectedModuleIds must be an array of coverage module IDs");
  }
  if (body.selectedModuleIds.some((id) => typeof id !== "string" || !id.trim())) {
    throw new HttpError(400, "Each selectedModuleIds entry must be a non-empty string");
  }

  const ids = body.selectedModuleIds.map((id) => id.trim());
  if (new Set(ids).size !== ids.length) {
    throw new HttpError(400, "selectedModuleIds must not contain duplicates");
  }
  return ids;
}

function parseMultipartInteger(value) {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return value;
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) ? parsed : value;
}

function parseMultipartNumber(value) {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  if (trimmed === "") return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : value;
}

export function validatePurchaseBill(body, { uploadedFile = null, isMultipart = false } = {}) {
  requireObject(body, "Request body");
  const allowedFields = new Set([
    "billNumber",
    "supplier",
    "purchaseDate",
    "itemName",
    "unitLabel",
    "quantity",
    "unitPriceRupees",
    "totalRupees",
    "status",
    "originalFilePath",
  ]);
  const unknownFields = Object.keys(body).filter((field) => !allowedFields.has(field));
  if (unknownFields.length) {
    throw new HttpError(400, "Request contains unsupported bill fields", { fields: unknownFields });
  }

  const normalized = isMultipart
    ? {
        ...body,
        purchaseDate: body.purchaseDate === "" ? null : body.purchaseDate,
        unitLabel: body.unitLabel === "" ? null : body.unitLabel,
        status: body.status === "" ? undefined : body.status,
        quantity: parseMultipartNumber(body.quantity),
        unitPriceRupees: parseMultipartInteger(body.unitPriceRupees),
        totalRupees: parseMultipartInteger(body.totalRupees),
      }
    : body;

  const requiredStrings = ["billNumber", "supplier", "itemName"];
  for (const field of requiredStrings) validateString(normalized[field], field, 160);

  if (normalized.purchaseDate !== undefined && normalized.purchaseDate !== null) {
    const isoDate = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})?)?$/;
    const datePart = typeof normalized.purchaseDate === "string" ? normalized.purchaseDate.slice(0, 10) : "";
    const validCalendarDate =
      /^\d{4}-\d{2}-\d{2}$/.test(datePart) &&
      new Date(`${datePart}T00:00:00.000Z`).toISOString().slice(0, 10) === datePart;
    if (!isoDate.test(normalized.purchaseDate ?? "") || !validCalendarDate || Number.isNaN(Date.parse(normalized.purchaseDate))) {
      throw new HttpError(400, "purchaseDate must be a valid ISO date string");
    }
  }

  if (normalized.unitLabel !== undefined && normalized.unitLabel !== null) {
    if (typeof normalized.unitLabel !== "string" || normalized.unitLabel.trim().length > 80) {
      throw new HttpError(400, "unitLabel must be a string of at most 80 characters");
    }
  }

  if (normalized.quantity !== undefined && (typeof normalized.quantity !== "number" || !Number.isFinite(normalized.quantity) || normalized.quantity <= 0)) {
    throw new HttpError(400, "quantity must be a positive number");
  }

  validateNonNegativeInteger(normalized.unitPriceRupees, "unitPriceRupees");
  validateNonNegativeInteger(normalized.totalRupees, "totalRupees");

  if (normalized.status !== undefined) validateString(normalized.status, "status", 40);
  if (!uploadedFile && normalized.originalFilePath !== undefined && normalized.originalFilePath !== null) {
    if (typeof normalized.originalFilePath !== "string" || normalized.originalFilePath.length > 2048) {
      throw new HttpError(400, "originalFilePath must be a string of at most 2048 characters");
    }
  }

  return {
    billNumber: normalized.billNumber.trim(),
    supplier: normalized.supplier.trim(),
    purchaseDate: normalized.purchaseDate ? new Date(normalized.purchaseDate) : null,
    itemName: normalized.itemName.trim(),
    unitLabel: normalized.unitLabel?.trim() || null,
    quantity: normalized.quantity ?? 1,
    unitPriceRupees: normalized.unitPriceRupees,
    totalRupees: normalized.totalRupees,
    status: normalized.status?.trim() || "Confirmed",
    originalFilePath: uploadedFile ? uploadedFile.originalFilePath : normalized.originalFilePath?.trim() || null,
    originalFileName: uploadedFile ? uploadedFile.originalFileName : null,
    originalMimeType: uploadedFile ? uploadedFile.originalMimeType : null,
    originalFileSizeBytes: uploadedFile ? uploadedFile.originalFileSizeBytes : null,
  };
}
