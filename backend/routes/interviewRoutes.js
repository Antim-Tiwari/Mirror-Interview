import express from "express";
import {
  startInterview,
  interviewRound,
  createFinalReport,
  createInterview,
  getInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview,
} from "../controllers/interviewController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(requireAuth);

// AI interview flow endpoints
router.post("/start", startInterview);
router.post("/round", interviewRound);
router.post("/final-report", createFinalReport);

// Interview CRUD endpoints
router.post("/", createInterview);
router.get("/", getInterviews);
router.get("/:id", getInterviewById);
router.patch("/:id", updateInterview);
router.delete("/:id", deleteInterview);

export default router;