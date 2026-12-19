import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const DEFAULT_MERCHANT_ID = "merchant-demo-ramesh";

export const PROJECT_ROOT = path.resolve(__dirname, "../..");
export const UPLOADS_ROOT = path.join(PROJECT_ROOT, "uploads");
export const BILLS_UPLOAD_DIR = path.join(UPLOADS_ROOT, "bills");
export const CLAIMS_UPLOAD_DIR = path.join(UPLOADS_ROOT, "claims");

export const MAX_UPLOAD_FILE_SIZE_BYTES =
  Number(process.env.MAX_UPLOAD_FILE_SIZE_BYTES) || 10 * 1024 * 1024;

export const IMAGE_MIME_EXTENSIONS = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

export const DOCUMENT_MIME_EXTENSIONS = {
  "application/pdf": [".pdf"],
};

export const BILL_MIME_EXTENSIONS = {
  ...IMAGE_MIME_EXTENSIONS,
  ...DOCUMENT_MIME_EXTENSIONS,
};

export const CLAIM_EVIDENCE_MIME_EXTENSIONS = {
  ...IMAGE_MIME_EXTENSIONS,
  ...DOCUMENT_MIME_EXTENSIONS,
};

export const ALLOWED_STATIC_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".pdf",
]);

export function toPublicFileUrl(originalFilePath) {
  if (!originalFilePath || typeof originalFilePath !== "string") return null;
  if (/^https?:\/\//i.test(originalFilePath) || originalFilePath.startsWith("/")) {
    return originalFilePath;
  }
  return `/${originalFilePath.replace(/^\/+/, "")}`;
}

export function attachEvidenceFileUrl(evidence) {
  if (!evidence) return evidence;
  return {
    ...evidence,
    fileUrl: toPublicFileUrl(evidence.originalFilePath),
  };
}

export function attachClaimFileUrls(claim) {
  if (!claim) return claim;
  return {
    ...claim,
    ...(Array.isArray(claim.evidence)
      ? { evidence: claim.evidence.map(attachEvidenceFileUrl) }
      : {}),
    ...(Array.isArray(claim.analyses)
      ? {
          analyses: claim.analyses.map((analysis) => ({
            ...analysis,
            ...(Array.isArray(analysis.evidenceRefs)
              ? {
                  evidenceRefs: analysis.evidenceRefs.map((ref) => ({
                    ...ref,
                    evidence: attachEvidenceFileUrl(ref.evidence),
                  })),
                }
              : {}),
          })),
        }
      : {}),
  };
}
