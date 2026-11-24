# Mirror Interview: System Architecture & Project Overview

This document provides a comprehensive analysis of the **Mirror Interview** codebase. It acts as a technical reference, architecture guide, and project overview based strictly on the current source code implementation.

---

## 1. PROJECT OVERVIEW

**Project Name:** Mirror Interview
**Project Purpose:** An AI-powered, real-time mock interview platform designed to simulate realistic voice-driven technical interviews.
**Problem Statement:** Job seekers often lack access to realistic interview practice and structured feedback. Traditional mock interviews require a human peer, while static question banks do not test communication skills or dynamic problem-solving under pressure.
**Target Users:** Job seekers, fresh graduates, and developers looking to improve their technical communication and interview skills.
**Business Objectives:** Provide an accessible, automated, and scalable platform for interview preparation that closely mirrors human interaction.
**Key Features:** Voice-driven interaction, dynamic question generation based on resume and context, continuous speech recognition, and structured AI evaluation.
**Unique Selling Points:** Real-time conversational AI, automatic silence detection for hands-free operation, and deeply personalized questions based on the user's parsed resume.
**Real-world Use Cases:** Preparing for behavioral and technical rounds, practicing communication skills, and identifying technical weaknesses before real job interviews.

---

## 2. FEATURE ANALYSIS

- **Resume Upload & Parsing:** Users can upload a PDF resume, which the backend parses using `pdfjs-dist` to extract text and generate a summary.
- **AI Question Generation:** Uses the Google Gemini API (gemini-3.8-flash) to generate dynamic, context-aware interview questions based on the job role and resume summary.
- **Voice-Based Interviewing:** Integrates the browser's Web Speech API (`window.SpeechRecognition`) for continuous listening.
- **Speech Recognition:** Captures user speech in real-time, displaying live interim transcripts alongside finalized transcripts.
- **Silence Detection:** Automatically detects when the user has stopped speaking for 4 seconds (`silenceDetection.js`), automatically submitting the answer for hands-free operation.
- **Automatic Question Progression:** The backend calculates average scores and manages a question count to determine when the interview should logically end.
- **Technical & Communication Score Evaluation:** The AI engine grades each answer on a scale of 1-10 for technical accuracy and communication clarity.
- **Dynamic Follow-Up Questions:** The backend prompts the AI to generate the next question based on the previous answer's strengths or weaknesses.
- **Strength & Weakness Analysis:** Identifies core competencies and knowledge gaps after each round, appending them to the interview memory.
- **Final Feedback Generation:** Compiles the entire interview memory into a comprehensive final report detailing overall performance.

---

## 3. COMPLETE USER WORKFLOW

1. **Interview Configuration:** The user accesses the Home page, specifies the target Job Role, and optionally uploads a PDF resume.
2. **Resume Processing:** The file is sent to `/api/resume/upload`, parsed, and summarized.
3. **AI Question Generation:** The frontend calls `/api/interview/start`, sending the job role and resume summary. The AI generates the opening question.
4. **Voice Answer Recording:** The user clicks "Start Answer." The Web Speech API begins listening and transcribing speech in real-time.
5. **Silence Detection:** If the user stops speaking for 4 seconds, the recording stops automatically.
6. **Answer Processing:** The transcribed text is submitted to `/api/interview/round` alongside the current interview "memory" (history, scores).
7. **AI Evaluation:** The Gemini LLM evaluates the answer, assigning scores and identifying strengths/weaknesses.
8. **Follow-up Question Generation:** In the same LLM call, the next dynamic question is generated.
9. **Interview Loop:** Steps 4-8 repeat until the termination condition is met (managed via `shouldEndInterview` logic).
10. **Feedback Report Generation:** Once completed, the frontend requests `/api/interview/final-report` and transitions to the Report page to display the results.

---

## 4. TECHNOLOGY STACK

**Frontend:**
- **Framework:** React 19 (via Vite)
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`), React-Redux
- **Routing:** React Router DOM
- **Styling:** Tailwind CSS v4

**Backend:**
- **Framework:** Node.js with Express.js
- **Middleware:** CORS, Express JSON parser, Multer (for file uploads)
- **Utilities:** `pdfjs-dist` (for PDF parsing), `dotenv`

**Database:**
- **Database Technology:** None. (The architecture is currently stateless. Interview state is managed in the frontend via Redux and passed back to the backend in the `memory` object).

**AI Components:**
- **LLM Provider:** Google Gemini API
- **Model:** `gemini-3.8-flash`
- **Speech Recognition:** Web Speech API (`window.SpeechRecognition` / `webkitSpeechRecognition`)

---

## 5. FRONTEND ARCHITECTURE

The frontend follows a feature-based architecture utilizing Redux Toolkit.

- **Routing Architecture:** Standard SPA routing via React Router (`/`, `/interview`, `/report`).
- **Component Hierarchy:** 
  - `App.jsx` (Router setup)
  - `pages/Home.jsx` (Configuration & Upload)
  - `pages/Interview.jsx` (Core interview logic, Speech API integration)
  - `pages/Report.jsx` (Final results display)
- **State Management:** Handled by Redux. The `interviewSlice.js` manages global state: `resumeData`, `jobRole`, `transcript`, `isListening`, `interviewMemory` (scores, weaknesses, previous questions).
- **Custom Hooks/Utils:** `silenceDetection.js` manages timers; `interviewFlow.js` manages termination logic.

---

## 6. BACKEND ARCHITECTURE

The backend utilizes a Service Layer pattern to isolate business logic from route definitions.

- **Entry Point:** `server.js` configures Express and mounts routes.
- **Route Structure:** `/api/resume` and `/api/interview`.
- **Controllers:** `resumeController.js` and `interviewController.js` handle request/response formatting and orchestrate services.
- **Services:**
  - `geminiService.js`: Wrapper for Axios calls to the Gemini API.
  - `promptService.js`: Contains structured system prompts for the LLM.
  - `finalReportService.js`: Generates the post-interview summary.
- **Utilities:** `pdfParser.js` extracts text from PDFs; `parseAIResponse.js` safely parses stringified JSON from the LLM.

---

## 7. AI INTERVIEW ENGINE ARCHITECTURE

The AI pipeline is highly structured to enforce JSON output and statelessness:

1. **Context Retention Strategy:** Because the backend has no database, context is retained via the frontend Redux store. On every round, the frontend sends `memory` (previous questions, average scores, accumulated strengths/weaknesses).
2. **Prompt Injection:** `promptService.js` injects `memory`, `resumeSummary`, and the `candidate Answer` into the system prompt.
3. **Structured Output:** The LLM is strictly instructed to return ONLY JSON containing `technicalScore`, `communicationScore`, `strengths`, `weaknesses`, `feedback`, and `nextQuestion`.
4. **Dynamic Question Selection:** The prompt instructs the LLM to adjust difficulty based on performance (e.g., "If candidate gives strong answers: Ask deeper implementation questions").
5. **Parsing:** `safeParseAIResponse.js` strips markdown formatting (like ` ```json `) to ensure the JSON can be parsed via `JSON.parse()`.

---

## 8. VOICE PROCESSING ARCHITECTURE

The voice processing happens entirely on the client side:

1. **Initialization:** Instantiates `window.SpeechRecognition`. Sets `continuous = true` and `interimResults = true`.
2. **Event Handling:** 
   - `onstart`: Updates Redux state to `isListening = true`.
   - `onresult`: Loops through results. Appends finalized speech to a `useRef`, and updates Redux with a combined string of `finalized + interim` text.
3. **Silence Detection Logic:** Every time `onresult` fires, `resetSilenceTimer()` is called. If no result is received for 4000ms, the timer callback executes `handleSilenceDetected()`, stops recognition, and triggers `submitAnswer()`.
4. **Auto-Restart:** If recognition drops unexpectedly (not manually stopped), `onend` automatically calls `recognition.start()` to keep the microphone active.

---
