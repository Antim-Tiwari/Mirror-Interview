import express from "express";
import multer from "multer";
import { uploadResume } from "../controllers/resumeController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

const upload = multer({ dest: "uploads/" });

router.post("/upload", requireAuth, upload.single("resume"), uploadResume);

export default router;