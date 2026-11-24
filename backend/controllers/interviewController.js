import { callGemini } from "../services/geminiService.js";
import { buildStartInterviewPrompt } from "../services/promptService.js";
import { buildRoundPrompt } from "../services/promptService.js";
import { safeParseAIResponse } from "../utils/parseAIResponse.js";
import { generateFinalReport } from "../services/finalReportService.js";

export const startInterview = async (req, res) => {
  try {
    const { jobRole, resumeSummary } = req.body;

    const messages =
      buildStartInterviewPrompt({
        jobRole,
        resumeSummary
      });

    const question =
      await callGemini(messages);

    res.json({
      success: true,
      question
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error:
        "Failed to start interview"
    });
  }
};


export const interviewRound = async (req, res) => {
  try {
    const { question, answer, jobRole, resumeSummary, memory } = req.body;

    const messages =
      buildRoundPrompt({
        question,
        answer,
        jobRole,
        resumeSummary,
        memory
      });

    const aiResponse =
      await callGemini(messages);

    const parsedResponse =
      safeParseAIResponse(aiResponse);

    console.log("PARSED AI RESPONSE:", parsedResponse);

    res.json({
      success: true,
      data: parsedResponse
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error:
        "Interview round failed"
    });
  }
};


export const createFinalReport = async (req, res) => {
  try {
    const { memory, jobRole } = req.body;
    const report = await generateFinalReport({
        memory,
        jobRole
      });
    res.status(200).json({
      success: true,
      report
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message:
        "Failed to generate final report"
    });
  }
};
