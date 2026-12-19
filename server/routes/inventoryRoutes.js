import { Router } from "express";
import { readInventorySummary } from "../controllers/inventoryController.js";

const router = Router();
router.get("/summary", readInventorySummary);

export default router;
