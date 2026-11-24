import express from "express";
import { startInterview }from "../controllers/interviewController.js";
import { interviewRound } from "../controllers/interviewController.js";
import { createFinalReport } from "../controllers/interviewController.js";

const router = express.Router();

router.post("/start", startInterview);
router.post("/round", interviewRound);
router.post("/final-report", createFinalReport);

export default router;