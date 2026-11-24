export const cleanAIResponse = (text) => {
  return text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();
};

// For questions other than the first one
export const safeParseAIResponse = (
  response
) => {
  try {
    const cleaned = response
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    return JSON.parse(cleaned);
  } catch (error) {
    console.error(
      "AI Response Parse Failed:",
      error
    );

    throw new Error(
      "Invalid AI response format"
    );
  }
};