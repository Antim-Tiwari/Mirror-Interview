import { buildFinalReportPrompt }
from "../prompts/finalReportPrompt.js";

import { callGemini }
from "./geminiService.js";

import { cleanAIResponse }
from "../utils/parseAIResponse.js";

export const generateFinalReport = async ({ memory, jobRole}) => {
  try {

    const prompt = buildFinalReportPrompt({ memory, jobRole });

    const response = await callGemini(prompt);

    return JSON.parse(cleanAIResponse(response));

  } catch (error) {
    console.error( "Final Report Error:", error.message );

    throw new Error(
      "Failed to generate final report"
    );
  }
};
