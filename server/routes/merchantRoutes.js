import { Router } from "express";
import { readMerchantProfile, writeMerchantProfile } from "../controllers/merchantController.js";

const router = Router();
router.get("/profile", readMerchantProfile);
router.put("/profile", writeMerchantProfile);

export default router;
