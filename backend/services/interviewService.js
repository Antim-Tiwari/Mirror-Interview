import { callGemini } from "./geminiService.js";
import { buildStartInterviewPrompt, buildRoundPrompt } from "./promptService.js";
import { safeParseAIResponse } from "../utils/parseAIResponse.js";
import { generateFinalReport } from "./finalReportService.js";

/**
 * Database & orchestration service for interviews and interview_rounds.
 * Expects a request-scoped Supabase client (req.supabase) so RLS is enforced per user.
 */

const FIELD_MAP = {
  jobRole: "job_role",
  resumeSummary: "resume_summary",
  status: "status",
  memory: "memory",
  averageTechnicalScore: "average_technical_score",
  averageCommunicationScore: "average_communication_score",
  finalReport: "final_report",
};

function mapInterviewUpdates(payload) {
  const updates = {};
  for (const [camelKey, column] of Object.entries(FIELD_MAP)) {
    if (payload[camelKey] !== undefined) {
      updates[column] = payload[camelKey];
    }
  }
  return updates;
}

// ── Core Database Operations ─────────────────────────────────────────────────

export async function createInterview({
  supabase,
  userId,
  jobRole,
  resumeSummary = null,
  memory = {},
}) {
  const { data, error } = await supabase
    .from("interviews")
    .insert({
      user_id: userId,
      job_role: jobRole.trim(),
      resume_summary: resumeSummary,
      status: "in_progress",
      memory,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function addInterviewRound({
  supabase,
  userId,
  interviewId,
  roundNumber,
  question,
  answer,
  technicalScore = null,
  communicationScore = null,
  feedback = null,
  strengths = [],
  weaknesses = [],
}) {
  const { data, error } = await supabase
    .from("interview_rounds")
    .insert({
      interview_id: interviewId,
      user_id: userId,
      round_number: roundNumber,
      question,
      answer,
      technical_score: technicalScore,
      communication_score: communicationScore,
      feedback,
      strengths,
      weaknesses,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getInterviewHistory({ supabase, userId }) {
  const { data, error } = await supabase
    .from("interviews")
    .select(
      "id, job_role, status, average_technical_score, average_communication_score, final_report, created_at, updated_at"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getInterviewById({ supabase, userId, interviewId }) {
  const { data: interview, error } = await supabase
    .from("interviews")
    .select("*")
    .eq("id", interviewId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!interview) return null;

  const { data: rounds, error: roundsError } = await supabase
    .from("interview_rounds")
    .select("*")
    .eq("interview_id", interviewId)
    .order("round_number", { ascending: true });

  if (roundsError) throw roundsError;

  return {
    ...interview,
    rounds: rounds ?? [],
  };
}

  export async function updateInterview({ supabase, userId, interviewId, payload }) {
    const updates = mapInterviewUpdates(payload);
    const { round } = payload;

    if (Object.keys(updates).length === 0 && !round) {
      const err = new Error("No update fields provided");
      err.statusCode = 400;
      throw err;
    }

    let updatedInterview = null;
    if (Object.keys(updates).length > 0) {
      const { data, error } = await supabase
        .from("interviews")
        .update(updates)
        .eq("id", interviewId)
        .eq("user_id", userId)
        .select()
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;
      updatedInterview = data;
    }

    let savedRound = null;
    if (round) {
      savedRound = await addInterviewRound({
        supabase,
        userId,
        interviewId,
        roundNumber: round.roundNumber,
        question: round.question,
        answer: round.answer,
        technicalScore: round.technicalScore ?? null,
        communicationScore: round.communicationScore ?? null,
        feedback: round.feedback ?? null,
        strengths: round.strengths ?? [],
        weaknesses: round.weaknesses ?? [],
      });
    }

    return { interview: updatedInterview, round: savedRound };
  }

  export async function deleteInterview({ supabase, userId, interviewId }) {
    const { data, error } = await supabase
      .from("interviews")
      .delete()
      .eq("id", interviewId)
      .eq("user_id", userId)
      .select("id")
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  // ── AI + DB Workflow Orchestration ───────────────────────────────────────────

  export async function startInterviewSession({
    supabase,
    userId,
    jobRole,
    resumeSummary = null,
    memory = {},
  }) {
    const messages = buildStartInterviewPrompt({ jobRole, resumeSummary });
    const question = await callGemini(messages);

    const interview = await createInterview({
      supabase,
      userId,
      jobRole,
      resumeSummary,
      memory,
    });

    return {
      interviewId: interview.id,
      interview,
      question,
    };
  }

  export async function processInterviewRound({
    supabase,
    userId,
    interviewId,
    roundNumber,
    question,
    answer,
    jobRole,
    resumeSummary,
    memory,
  }) {
    const messages = buildRoundPrompt({
      question,
      answer,
      jobRole,
      resumeSummary,
      memory,
    });

    const aiResponse = await callGemini(messages);
    const parsedResponse = safeParseAIResponse(aiResponse);

    let savedRound = null;
    if (interviewId) {
      const effectiveRoundNumber =
        roundNumber ?? (memory?.questionCount ?? 0) + 1;

      savedRound = await addInterviewRound({
        supabase,
        userId,
        interviewId,
        roundNumber: effectiveRoundNumber,
        question,
        answer,
        technicalScore: parsedResponse.technicalScore ?? null,
        communicationScore: parsedResponse.communicationScore ?? null,
        feedback: parsedResponse.feedback ?? null,
        strengths: parsedResponse.strengths ?? [],
        weaknesses: parsedResponse.weaknesses ?? [],
      });
    }

    return { data: parsedResponse, round: savedRound };
  }

  export async function finalizeInterviewReport({
    supabase,
    userId,
    interviewId,
    memory,
    jobRole,
  }) {
    const report = await generateFinalReport({ memory, jobRole });

    let updatedInterview = null;
    if (interviewId) {
      const result = await updateInterview({
        supabase,
        userId,
        interviewId,
        payload: {
          status: "completed",
          finalReport: report,
          memory: memory ?? {},
          averageTechnicalScore: memory?.averageTechnicalScore ?? null,
          averageCommunicationScore: memory?.averageCommunicationScore ?? null,
        },
      });
      updatedInterview = result?.interview ?? null;
    }

    return { report, interview: updatedInterview };
  }
