import { asyncHandler } from "../middleware/httpErrors.js";
import { validateCoverageUpdate } from "../middleware/validation.js";
import { getCoverage, updateCoverage } from "../services/coverageService.js";

export const readCoverage = asyncHandler(async (_request, response) => {
  const coverage = await getCoverage();
  response.status(200).json({ success: true, data: coverage });
});

export const writeCoverage = asyncHandler(async (request, response) => {
  const selectedIds = validateCoverageUpdate(request.body);
  const coverage = await updateCoverage(selectedIds);
  response.status(200).json({ success: true, data: coverage });
});
