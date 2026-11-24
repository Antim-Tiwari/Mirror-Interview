import { parsePDF } from "../utils/pdfParser.js";
// import { summarizeResume } from "../services/resumeServices.js";

export const uploadResume = async (req, res) => {
  try {
    const filePath = req.file.path;
    
    const text = await parsePDF(filePath);

    // const summary = await summarizeResume(text);
    
    res.json({
      message: "Resume parsed successfully",
      summary: text
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to parse resume" });
  }
};