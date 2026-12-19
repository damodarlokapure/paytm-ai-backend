import { asyncHandler } from "../middleware/httpErrors.js";
import { cleanupUploadedFiles } from "../middleware/upload.js";
import { validatePurchaseBill } from "../middleware/validation.js";
import { createPurchaseBill, listPurchaseBills } from "../services/billService.js";

export const readPurchaseBills = asyncHandler(async (_request, response) => {
  const bills = await listPurchaseBills();
  response.status(200).json({ success: true, data: bills });
});

export const writePurchaseBill = asyncHandler(async (request, response) => {
  try {
    const input = validatePurchaseBill(request.body ?? {}, {
      uploadedFile: request.uploadedFileMeta ?? null,
      isMultipart: Boolean(request.is("multipart/form-data")),
    });
    const bill = await createPurchaseBill(input);
    response.status(201).json({ success: true, data: bill });
  } catch (error) {
    await cleanupUploadedFiles(request);
    throw error;
  }
});
