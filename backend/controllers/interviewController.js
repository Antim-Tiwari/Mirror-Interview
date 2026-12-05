import * as interviewService from "../services/interviewService.js";

function isValidJobRole(jobRole) {
  return typeof jobRole === "string" && jobRole.trim().length > 0;
}

export const startInterview = async (req, res) => {
  try {
    if (!isValidJobRole(req.body.jobRole)) {
      return res.status(400).json({ error: "jobRole is required" });
    }

    const result = await interviewService.startInterviewSession({
      supabase: req.supabase,
      userId: req.user.id,
      ...req.body,
    });

    return res.status(201).json({ success: true, ...result });
  } catch (error) {
    console.error("Start interview error:", error);
    return res.status(500).json({ error: "Failed to start interview" });
  }
};

export const interviewRound = async (req, res) => {
  try {
    const result = await interviewService.processInterviewRound({
      supabase: req.supabase,
      userId: req.user.id,
      ...req.body,
    });

    return res.json({ success: true, ...result });
  } catch (error) {
    console.error("Interview round error:", error);
    return res.status(500).json({ error: "Interview round failed" });
  }
};

export const createFinalReport = async (req, res) => {
  try {
    const result = await interviewService.finalizeInterviewReport({
      supabase: req.supabase,
      userId: req.user.id,
      ...req.body,
    });

    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    console.error("Create final report error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate final report",
    });
  }
};

export const createInterview = async (req, res) => {
  try {
    if (!isValidJobRole(req.body.jobRole)) {
      return res.status(400).json({ error: "jobRole is required" });
    }

    const interview = await interviewService.createInterview({
      supabase: req.supabase,
      userId: req.user.id,
      ...req.body,
    });

    return res.status(201).json({ success: true, interview });
  } catch (error) {
    console.error("Create interview error:", error);
    return res.status(500).json({ error: "Failed to create interview" });
  }
};

export const getInterviews = async (req, res) => {
  try {
    const interviews = await interviewService.getInterviewHistory({
      supabase: req.supabase,
      userId: req.user.id,
    });

    return res.json({ success: true, interviews });
  } catch (error) {
    console.error("Get interviews error:", error);
    return res.status(500).json({ error: "Failed to fetch interviews" });
  }
};

export const getInterviewById = async (req, res) => {
  try {
    const interview = await interviewService.getInterviewById({
      supabase: req.supabase,
      userId: req.user.id,
      interviewId: req.params.id,
    });

    if (!interview) {
      return res.status(404).json({ error: "Interview not found" });
    }

    return res.json({ success: true, interview });
  } catch (error) {
    console.error("Get interview error:", error);
    return res.status(500).json({ error: "Failed to fetch interview" });
  }
};

export const updateInterview = async (req, res) => {
  try {
    const result = await interviewService.updateInterview({
      supabase: req.supabase,
      userId: req.user.id,
      interviewId: req.params.id,
      payload: req.body,
    });

    if (!result) {
      return res.status(404).json({ error: "Interview not found" });
    }

    return res.json({ success: true, ...result });
  } catch (error) {
    console.error("Update interview error:", error);
    const status = error.statusCode ?? 500;
    return res.status(status).json({
      error: status === 400 ? error.message : "Failed to update interview",
    });
  }
};

export const deleteInterview = async (req, res) => {
  try {
    const deleted = await interviewService.deleteInterview({
      supabase: req.supabase,
      userId: req.user.id,
      interviewId: req.params.id,
    });

    if (!deleted) {
      return res.status(404).json({ error: "Interview not found" });
    }

    return res.json({ success: true, message: "Interview deleted" });
  } catch (error) {
    console.error("Delete interview error:", error);
    return res.status(500).json({ error: "Failed to delete interview" });
  }
};
