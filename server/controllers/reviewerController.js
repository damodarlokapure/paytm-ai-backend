import { asyncHandler } from "../middleware/httpErrors.js";
import {
  validateClaimId,
  validateClaimListStatus,
  validateInformationRequest,
  validateReviewOutcome,
  validateReviewerActor,
  validateReviewerNote,
} from "../middleware/claimValidation.js";
import {
  createReviewerNote,
  getReviewerClaim,
  listReviewerClaims,
  markClaimUnderReview,
  recordReviewerOutcome,
  requestClaimInformation,
} from "../services/reviewerService.js";

export const readReviewerClaims = asyncHandler(async (request, response) => {
  const result = await listReviewerClaims(validateClaimListStatus(request.query.status));
  response.status(200).json({ success: true, data: result });
});

export const readReviewerClaim = asyncHandler(async (request, response) => {
  const claim = await getReviewerClaim(validateClaimId(request.params.id));
  response.status(200).json({ success: true, data: claim });
});

export const writeReviewerNote = asyncHandler(async (request, response) => {
  const id = validateClaimId(request.params.id);
  const note = await createReviewerNote(id, validateReviewerNote(request.body));
  response.status(201).json({ success: true, data: note });
});

export const requestInformation = asyncHandler(async (request, response) => {
  const id = validateClaimId(request.params.id);
  const input = validateInformationRequest(request.body);
  const claim = await requestClaimInformation(id, input);
  response.status(200).json({ success: true, data: claim });
});

export const moveClaimUnderReview = asyncHandler(async (request, response) => {
  const id = validateClaimId(request.params.id);
  const reviewerName = validateReviewerActor(request.body);
  const claim = await markClaimUnderReview(id, reviewerName);
  response.status(200).json({ success: true, data: claim });
});

export const writeReviewerOutcome = asyncHandler(async (request, response) => {
  const id = validateClaimId(request.params.id);
  const outcome = await recordReviewerOutcome(id, validateReviewOutcome(request.body));
  response.status(201).json({
    success: true,
    data: {
      ...outcome,
      decisionAuthority: "PROTOTYPE_REVIEWER_ONLY",
      insurerDecision: false,
    },
  });
});
