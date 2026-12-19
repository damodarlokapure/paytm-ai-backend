import { asyncHandler } from "../middleware/httpErrors.js";
import { getInventorySummary } from "../services/inventoryService.js";

export const readInventorySummary = asyncHandler(async (_request, response) => {
  const summary = await getInventorySummary();
  response.status(200).json({ success: true, data: summary });
});
