import { Router } from "express";
import { readPurchaseBills, writePurchaseBill } from "../controllers/billController.js";
import { uploadBillFile } from "../middleware/upload.js";

const router = Router();
router.get("/", readPurchaseBills);
router.post("/", uploadBillFile, writePurchaseBill);

export default router;
