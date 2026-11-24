import axios from "axios";

// Active, high-availability Gemini models on Google AI Studio API.
// Flash-lite models have high throughput and avoid the 503 high-demand spikes of standard flash.
const FALLBACK_MODELS = [
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite",
  "gemini-3.8-flash",
];

export const callGemini = async (messages) => {
  const systemMessages = messages
    .filter((message) => message.role === "system")
    .map((message) => message.content);

  const contents = messages
    .filter((message) => message.role !== "system")
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));

  const payload = {
    systemInstruction: systemMessages.length
      ? {
          parts: [{ text: systemMessages.join("\n") }],
        }
      : undefined,
    contents,
    generationConfig: {
      temperature: 0.7,
    },
  };

  let lastError = null;

  for (const model of FALLBACK_MODELS) {
    try {
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        payload,
        {
          headers: {
            "x-goog-api-key": process.env.GEMINI_API_KEY,
            "Content-Type": "application/json",
          },
          timeout: 25000,
        }
      );

      const content = response.data?.candidates?.[0]?.content?.parts
        ?.filter((part) => typeof part.text === "string")
        ?.map((part) => part.text)
        .join("");

      if (!content) {
        throw new Error(`Empty response content from Gemini model ${model}`);
      }

      return content;
    } catch (error) {
      const statusCode = error.response?.status;
      const apiError = error.response?.data?.error;

      console.warn(
        `Gemini model '${model}' failed with status ${statusCode || error.code || "unknown"}:`,
        apiError?.message || error.message
      );

      lastError = error;

      // If the model is 503 (high demand), 404 (not found / deprecated), or 429 (quota), try the next fallback model
      if (statusCode === 503 || statusCode === 404 || statusCode === 429) {
        continue;
      }

      // For invalid requests, invalid auth, etc., throw immediately
      throw error;
    }
  }

  console.error(
    "All Gemini models exhausted. Final error:",
    lastError.response?.data || lastError.message
  );
  throw lastError;
};
