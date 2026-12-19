import { Router } from "express";
import {
  moveClaimUnderReview,
  readReviewerClaim,
  readReviewerClaims,
  requestInformation,
  writeReviewerNote,
  writeReviewerOutcome,
} from "../controllers/reviewerController.js";

// Demo-only routes: reviewer actions are unauthenticated until authentication is added.
const router = Router();
router.get("/claims", readReviewerClaims);
router.get("/claims/:id", readReviewerClaim);
router.post("/claims/:id/notes", writeReviewerNote);
router.post("/claims/:id/request-information", requestInformation);
router.post("/claims/:id/under-review", moveClaimUnderReview);
router.post("/claims/:id/outcome", writeReviewerOutcome);

export default router;
