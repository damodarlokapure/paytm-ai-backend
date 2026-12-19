import "dotenv/config";
import path from "node:path";
import cors from "cors";
import express from "express";
import {
  ALLOWED_STATIC_EXTENSIONS,
  BILLS_UPLOAD_DIR,
  CLAIMS_UPLOAD_DIR,
} from "./config/constants.js";
import { prisma } from "./config/prisma.js";
import billRoutes from "./routes/billRoutes.js";
import coverageRoutes from "./routes/coverageRoutes.js";
import claimRoutes from "./routes/claimRoutes.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import merchantRoutes from "./routes/merchantRoutes.js";
import reviewerRoutes from "./routes/reviewerRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/httpErrors.js";
import { ensureUploadDirectories } from "./middleware/upload.js";

ensureUploadDirectories();

const app = express();
const port = Number(process.env.PORT) || 5000;
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";

function createSafeUploadStaticMiddleware(directory) {
  const staticHandler = express.static(directory, {
    dotfiles: "deny",
    index: false,
    redirect: false,
    fallthrough: true,
    setHeaders: (response) => {
      response.setHeader("X-Content-Type-Options", "nosniff");
      response.setHeader("Content-Disposition", "inline");
      response.setHeader("Cache-Control", "private, max-age=3600");
    },
  });

  return (request, response, next) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      next();
      return;
    }

    let decodedPath;
    try {
      decodedPath = decodeURIComponent(request.path);
    } catch {
      response.status(400).json({
        success: false,
        error: { code: "INVALID_PATH", message: "Malformed file path" },
      });
      return;
    }

    if (
      decodedPath.includes("\0") ||
      decodedPath.includes("\\") ||
      decodedPath.includes("..")
    ) {
      response.status(400).json({
        success: false,
        error: { code: "INVALID_PATH", message: "Invalid file path" },
      });
      return;
    }

    const segments = decodedPath.split("/").filter(Boolean);
    if (segments.length !== 1 || segments[0].startsWith(".")) {
      response.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Uploaded file was not found" },
      });
      return;
    }

    const ext = path.extname(segments[0]).toLowerCase();
    if (!ALLOWED_STATIC_EXTENSIONS.has(ext)) {
      response.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Uploaded file was not found" },
      });
      return;
    }

    staticHandler(request, response, () => {
      response.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Uploaded file was not found" },
      });
    });
  };
}

app.use(cors({ origin: frontendUrl }));
app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.status(200).json({
    success: true,
    message: "BizKavach backend is running",
    timestamp: new Date().toISOString(),
  });
});

app.use("/uploads/bills", createSafeUploadStaticMiddleware(BILLS_UPLOAD_DIR));
app.use("/uploads/claims", createSafeUploadStaticMiddleware(CLAIMS_UPLOAD_DIR));

app.use("/api/merchant", merchantRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/reviewer", reviewerRoutes);
app.use("/api/coverage", coverageRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/inventory", inventoryRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

try {
  await prisma.$connect();
  app.listen(port, () => {
    console.log(`BizKavach backend listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error("Failed to connect to the SQLite database:", error);
  process.exit(1);
}
