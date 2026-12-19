import { asyncHandler } from "../middleware/httpErrors.js";
import { validateProfileUpdate } from "../middleware/validation.js";
import { getMerchantProfile, updateMerchantProfile } from "../services/merchantService.js";

export const readMerchantProfile = asyncHandler(async (_request, response) => {
  const profile = await getMerchantProfile();
  response.status(200).json({ success: true, data: profile });
});

export const writeMerchantProfile = asyncHandler(async (request, response) => {
  const input = validateProfileUpdate(request.body);
  const profile = await updateMerchantProfile(input);
  response.status(200).json({ success: true, data: profile });
});
