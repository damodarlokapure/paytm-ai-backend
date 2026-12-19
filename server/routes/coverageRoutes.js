import { Router } from "express";
import { readCoverage, writeCoverage } from "../controllers/coverageController.js";

const router = Router();
router.get("/", readCoverage);
router.put("/", writeCoverage);

export default router;
