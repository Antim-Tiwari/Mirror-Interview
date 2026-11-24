export const buildFinalReportPrompt = ({
  memory,
  jobRole
}) => {

  return [
    {
      role: "system",
      content: `
You are an expert technical interviewer.

Generate a concise final interview evaluation report.

Rules:
- Be realistic and professional
- Be concise
- Summarize candidate performance
- Mention strengths
- Mention improvement areas
- Mention interview readiness level

Consolidate similar strengths and weaknesses into clear non-repetitive insights.
Do not repeat similar points.
Summarize overlapping observations into concise professional feedback.

Return ONLY valid JSON.
No markdown.
`
    },

    {
      role: "user",
      content: `
Job Role:
${jobRole}

Average Technical Score:
${memory.averageTechnicalScore}

Average Communication Score:
${memory.averageCommunicationScore}

Strengths:
${memory.strengths.join(", ")}

Weaknesses:
${memory.weaknesses.join(", ")}

Return JSON in this exact format:

{
  "summary": "",
  "recommendation": "",
  "finalStrengths": [],
  "finalWeaknesses": []
}
`
    }
  ];
};