import { randomUUID } from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import multer from "multer";
import {
  BILL_MIME_EXTENSIONS,
  BILLS_UPLOAD_DIR,
  CLAIM_EVIDENCE_MIME_EXTENSIONS,
  CLAIMS_UPLOAD_DIR,
  IMAGE_MIME_EXTENSIONS,
  MAX_UPLOAD_FILE_SIZE_BYTES,
} from "../config/constants.js";
import { HttpError } from "./httpErrors.js";

export function ensureUploadDirectories() {
  fs.mkdirSync(BILLS_UPLOAD_DIR, { recursive: true });
  fs.mkdirSync(CLAIMS_UPLOAD_DIR, { recursive: true });
}

export function sanitizeOriginalFileName(originalname) {
  if (typeof originalname !== "string") return "upload";
  const base = path.basename(originalname).replace(/[\x00-\x1f\x7f]/g, "").trim();
  return (base || "upload").slice(0, 255);
}

function validateExtensionAndMime(file, allowedMimeExtensions) {
  if (!file || typeof file.originalname !== "string" || file.originalname.includes("\0")) {
    throw new HttpError(400, "Uploaded file has an invalid filename");
  }
  const allowedExts = allowedMimeExtensions[file.mimetype];
  if (!allowedExts) {
    throw new HttpError(400, `Unsupported file MIME type: ${file.mimetype || "unknown"}`, {
      allowedMimeTypes: Object.keys(allowedMimeExtensions),
    });
  }
  const ext = path.extname(path.basename(file.originalname)).toLowerCase();
  if (!ext || !allowedExts.includes(ext)) {
    throw new HttpError(
      400,
      `File extension "${ext || "(none)"}" does not match MIME type "${file.mimetype}"`,
      { allowedExtensions: allowedExts },
    );
  }
  return ext;
}

export async function cleanupUploadedFile(file) {
  const filePath = file?.path || file?.diskPath;
  if (!filePath) return;
  try {
    await fsp.unlink(filePath);
  } catch (error) {
    if (error?.code !== "ENOENT") {
      console.error(`Failed to clean up uploaded file ${filePath}:`, error);
    }
  }
}

export async function cleanupUploadedFiles(request) {
  const files = [];
  if (request?.file) files.push(request.file);
  if (Array.isArray(request?.files)) {
    files.push(...request.files);
  } else if (request?.files && typeof request.files === "object") {
    for (const group of Object.values(request.files)) {
      if (Array.isArray(group)) files.push(...group);
    }
  }
  await Promise.all(files.map(cleanupUploadedFile));
}

export function validateClaimFileForType(uploadedFileMeta, evidenceType) {
  if (!uploadedFileMeta) return;
  if (evidenceType === "PHOTO" && !IMAGE_MIME_EXTENSIONS[uploadedFileMeta.originalMimeType]) {
    throw new HttpError(400, "Claim photographs must be JPEG, PNG, or WebP images", {
      allowedMimeTypes: Object.keys(IMAGE_MIME_EXTENSIONS),
    });
  }
}

function createUploadMiddleware({ targetDir, subfolder, allowedMimeExtensions, fieldName = "file" }) {
  const storage = multer.diskStorage({
    destination: (_request, _file, callback) => {
      try {
        fs.mkdirSync(targetDir, { recursive: true });
        callback(null, targetDir);
      } catch (error) {
        callback(error, targetDir);
      }
    },
    filename: (_request, file, callback) => {
      try {
        const ext = validateExtensionAndMime(file, allowedMimeExtensions);
        callback(null, `${Date.now()}-${randomUUID()}${ext}`);
      } catch (error) {
        callback(error, "");
      }
    },
  });

  const uploader = multer({
    storage,
    limits: {
      fileSize: MAX_UPLOAD_FILE_SIZE_BYTES,
      files: 1,
    },
    fileFilter: (_request, file, callback) => {
      try {
        validateExtensionAndMime(file, allowedMimeExtensions);
        callback(null, true);
      } catch (error) {
        callback(error, false);
      }
    },
  }).single(fieldName);

  return (request, response, next) => {
    if (!request.is("multipart/form-data")) {
      next();
      return;
    }

    uploader(request, response, async (error) => {
      if (error) {
        await cleanupUploadedFiles(request);
        next(error);
        return;
      }

      if (request.file) {
        if (request.file.size <= 0) {
          await cleanupUploadedFiles(request);
          next(new HttpError(400, "Uploaded file cannot be empty"));
          return;
        }
        request.uploadedFileMeta = {
          originalFilePath: path.posix.join("uploads", subfolder, request.file.filename),
          originalFileName: sanitizeOriginalFileName(request.file.originalname),
          originalMimeType: request.file.mimetype,
          originalFileSizeBytes: request.file.size,
          diskPath: request.file.path,
        };
      }

      next();
    });
  };
}

export const uploadBillFile = createUploadMiddleware({
  targetDir: BILLS_UPLOAD_DIR,
  subfolder: "bills",
  allowedMimeExtensions: BILL_MIME_EXTENSIONS,
});

export const uploadClaimFile = createUploadMiddleware({
  targetDir: CLAIMS_UPLOAD_DIR,
  subfolder: "claims",
  allowedMimeExtensions: CLAIM_EVIDENCE_MIME_EXTENSIONS,
});
