import { Router } from "express";
import {
  addClaimEvidence,
  confirmClaim,
  editMerchantClaim,
  readClaimStatus,
  readMerchantClaim,
  readMerchantClaims,
  respondToClaimRequest,
  submitClaim,
  writeMerchantClaim,
} from "../controllers/claimsController.js";
import { validateClaimIdParam } from "../middleware/claimValidation.js";
import { uploadClaimFile } from "../middleware/upload.js";

const router = Router();
router.get("/", readMerchantClaims);
router.post("/", writeMerchantClaim);
router.get("/:id", readMerchantClaim);
router.put("/:id", editMerchantClaim);
router.post("/:id/evidence", validateClaimIdParam, uploadClaimFile, addClaimEvidence);
router.put("/:id/confirm", confirmClaim);
router.post("/:id/submit", submitClaim);
router.get("/:id/status", readClaimStatus);
router.post("/:id/documents", validateClaimIdParam, uploadClaimFile, respondToClaimRequest);

export default router;
