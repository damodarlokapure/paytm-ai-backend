import { asyncHandler } from "../middleware/httpErrors.js";
import { cleanupUploadedFiles } from "../middleware/upload.js";
import {
  validateClaimDraftUpdate,
  validateClaimId,
  validateClaimListStatus,
  validateConfirmation,
  validateEvidence,
  validateNewClaim,
} from "../middleware/claimValidation.js";
import {
  addMerchantEvidence,
  confirmMerchantClaim,
  createMerchantClaim,
  getMerchantClaim,
  getMerchantClaimStatus,
  listMerchantClaims,
  respondToInformationRequest,
  submitMerchantClaim,
  updateMerchantDraft,
} from "../services/claimsService.js";

export const readMerchantClaims = asyncHandler(async (request, response) => {
  const claims = await listMerchantClaims(validateClaimListStatus(request.query.status));
  response.status(200).json({ success: true, data: claims });
});

export const readMerchantClaim = asyncHandler(async (request, response) => {
  const claim = await getMerchantClaim(validateClaimId(request.params.id));
  response.status(200).json({ success: true, data: claim });
});

export const writeMerchantClaim = asyncHandler(async (request, response) => {
  const claim = await createMerchantClaim(validateNewClaim(request.body));
  response.status(201).json({ success: true, data: claim });
});

export const editMerchantClaim = asyncHandler(async (request, response) => {
  const id = validateClaimId(request.params.id);
  const input = validateClaimDraftUpdate(request.body);
  const claim = await updateMerchantDraft(id, input);
  response.status(200).json({ success: true, data: claim });
});

export const addClaimEvidence = asyncHandler(async (request, response) => {
  try {
    const id = validateClaimId(request.params.id);
    const input = validateEvidence(request.body ?? {}, {
      uploadedFile: request.uploadedFileMeta ?? null,
      isMultipart: Boolean(request.is("multipart/form-data")),
    });
    const evidence = await addMerchantEvidence(id, input);
    response.status(201).json({ success: true, data: evidence });
  } catch (error) {
    await cleanupUploadedFiles(request);
    throw error;
  }
});

export const confirmClaim = asyncHandler(async (request, response) => {
  const id = validateClaimId(request.params.id);
  validateConfirmation(request.body);
  const claim = await confirmMerchantClaim(id);
  response.status(200).json({ success: true, data: claim });
});

export const submitClaim = asyncHandler(async (request, response) => {
  const claim = await submitMerchantClaim(validateClaimId(request.params.id));
  response.status(200).json({ success: true, data: claim });
});

export const readClaimStatus = asyncHandler(async (request, response) => {
  const status = await getMerchantClaimStatus(validateClaimId(request.params.id));
  response.status(200).json({ success: true, data: status });
});

export const respondToClaimRequest = asyncHandler(async (request, response) => {
  try {
    const id = validateClaimId(request.params.id);
    const input = validateEvidence(request.body ?? {}, {
      documentResponse: true,
      uploadedFile: request.uploadedFileMeta ?? null,
      isMultipart: Boolean(request.is("multipart/form-data")),
    });
    const evidence = await respondToInformationRequest(id, input);
    response.status(201).json({ success: true, data: evidence });
  } catch (error) {
    await cleanupUploadedFiles(request);
    throw error;
  }
});
