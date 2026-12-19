import fs from "node:fs";
import multer from "multer";
import { MAX_UPLOAD_FILE_SIZE_BYTES } from "../config/constants.js";

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

function bestEffortCleanupRequestFiles(request) {
  const files = [];
  if (request?.file) files.push(request.file);
  if (Array.isArray(request?.files)) {
    files.push(...request.files);
  } else if (request?.files && typeof request.files === "object") {
    for (const group of Object.values(request.files)) {
      if (Array.isArray(group)) files.push(...group);
    }
  }
  for (const file of files) {
    const filePath = file?.path;
    if (!filePath) continue;
    fs.unlink(filePath, (err) => {
      if (err && err.code !== "ENOENT") {
        console.error(`Failed to clean up uploaded file ${filePath}:`, err);
      }
    });
  }
}

export function asyncHandler(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}

export function notFoundHandler(_request, response) {
  response.status(404).json({
    success: false,
    error: { code: "NOT_FOUND", message: "Route not found" },
  });
}

export function errorHandler(error, request, response, _next) {
  bestEffortCleanupRequestFiles(request);
  if (response.headersSent) return;

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      const maxMb = Math.round((MAX_UPLOAD_FILE_SIZE_BYTES / (1024 * 1024)) * 10) / 10;
      response.status(413).json({
        success: false,
        error: {
          code: "FILE_TOO_LARGE",
          message: `Uploaded file exceeds the maximum allowed size of ${maxMb} MB`,
        },
      });
      return;
    }
    response.status(400).json({
      success: false,
      error: {
        code: "UPLOAD_ERROR",
        message: error.message || "Invalid file upload",
      },
    });
    return;
  }

  if (error instanceof HttpError) {
    response.status(error.status).json({
      success: false,
      error: {
        code: error.status === 404 ? "NOT_FOUND" : error.status === 409 ? "CONFLICT" : "VALIDATION_ERROR",
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    });
    return;
  }

  if (error?.type === "entity.parse.failed") {
    response.status(400).json({
      success: false,
      error: { code: "INVALID_JSON", message: "Request body must be valid JSON" },
    });
    return;
  }

  if (error?.code === "P2002") {
    response.status(409).json({
      success: false,
      error: { code: "CONFLICT", message: "A record with these values already exists" },
    });
    return;
  }

  if (error?.code === "P2025") {
    response.status(404).json({
      success: false,
      error: { code: "NOT_FOUND", message: "Requested record was not found" },
    });
    return;
  }

  console.error("Unhandled API error:", error);
  response.status(500).json({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" },
  });
}
