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

- **User Authentication:** Supabase Auth integration (`AuthContext.jsx`, `pages/Auth.jsx`) with email/password sign-up, sign-in, and protected routes.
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
- **Interview History & Profile:** Persists interviews, individual rounds, and final reports in Supabase PostgreSQL so users can review past sessions, inspect round-by-round feedback, reopen reports, or delete interviews on `/profile`.

---

## 3. COMPLETE USER WORKFLOW

1. **Authentication:** The user signs up or signs in at `/login` via Supabase Auth; protected routes guard `/`, `/interview`, `/report`, and `/profile`.
2. **Interview Configuration:** The user accesses the Home page, specifies the target Job Role, and optionally uploads a PDF resume.
3. **Resume Processing:** The file is sent to `/api/resume/upload` (with a Bearer JWT), parsed, and summarized.
4. **AI Question Generation:** The frontend calls `/api/interview/start`, which creates an `in_progress` record in `interviews` and generates the opening question.
5. **Voice Answer Recording:** The user clicks "Start Answer." The Web Speech API begins listening and transcribing speech in real-time.
6. **Silence Detection:** If the user stops speaking for 4 seconds, the recording stops automatically.
7. **Answer Processing:** The transcribed text is submitted to `/api/interview/round` alongside `interviewId`, `roundNumber`, and the current interview "memory" (history, scores).
8. **AI Evaluation & Persistence:** The Gemini LLM evaluates the answer, assigns scores/strengths/weaknesses, and saves the round in `interview_rounds`.
9. **Follow-up Question Generation:** In the same LLM call, the next dynamic question is generated.
10. **Interview Loop:** Steps 5-9 repeat until the termination condition is met (managed via `shouldEndInterview` logic).
11. **Feedback Report Generation:** Once completed, the frontend requests `/api/interview/final-report`, updates the `interviews` record to `completed` with the final report and average scores, and transitions to `/report`.
12. **Profile & History:** Users can visit `/profile` to view summary stats, inspect past rounds, reopen full reports (`/report?id=...`), or delete sessions.

---

## 4. TECHNOLOGY STACK

**Frontend:**
- **Framework:** React 19 (via Vite)
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`), React-Redux, React Context (`AuthContext`)
- **Authentication & API Client:** `@supabase/supabase-js`, Axios (`lib/api.js` with JWT interceptor)
- **Routing:** React Router DOM
- **Styling:** Tailwind CSS v4

**Backend:**
- **Framework:** Node.js with Express.js
- **Middleware:** CORS, Express JSON parser, Multer (for file uploads), `requireAuth` (Supabase JWT verification)
- **Utilities:** `pdfjs-dist` (for PDF parsing), `dotenv`

**Database:**
- **Database Technology:** Supabase PostgreSQL (`@supabase/supabase-js`) with `interviews` and `interview_rounds` tables protected by Row Level Security (RLS) policies (`backend/supabase/schema.sql`).

**AI Components:**
- **LLM Provider:** Google Gemini API
- **Model:** `gemini-3.8-flash`
- **Speech Recognition:** Web Speech API (`window.SpeechRecognition` / `webkitSpeechRecognition`)

---

## 5. FRONTEND ARCHITECTURE

The frontend follows a feature-based architecture utilizing Redux Toolkit.

- **Routing Architecture:** Protected SPA routing via React Router (`/login`, `/`, `/interview`, `/report`, `/profile`).
- **Component Hierarchy:** 
  - `App.jsx` (Router & `ProtectedRoute` setup)
  - `context/AuthContext.jsx` (Supabase auth session state & `signIn` / `signUp` / `signOut`)
  - `pages/Auth.jsx` (Sign In & Create Account)
  - `pages/Home.jsx` (Configuration & Upload)
  - `pages/Interview.jsx` (Core interview logic, Speech API integration)
  - `pages/Report.jsx` (Final results display, supports `/report?id=...` hydration)
  - `pages/Profile.jsx` (User profile stats & interview history)
- **State Management:** Handled by Redux (`interviewSlice.js` manages `interviewId`, `resumeData`, `jobRole`, `transcript`, `isListening`, `interviewMemory`, and `finalReport`) and `AuthContext` for user session state.
- **Lib & Utils:** `lib/supabase.js` (Supabase client), `lib/api.js` (authenticated Axios client), `silenceDetection.js` (timers), and `interviewFlow.js` (termination logic).

---

## 6. BACKEND ARCHITECTURE

The backend utilizes a Service Layer pattern to isolate business logic from route definitions.

- **Entry Point:** `server.js` configures Express and mounts routes.
- **Config & Middleware:**
  - `config/supabase.js`: Initializes the Supabase client and creates per-request user-scoped clients for RLS.
  - `middleware/authMiddleware.js`: `requireAuth` verifies Supabase Bearer tokens via `supabase.auth.getUser(token)` and attaches `req.user` and `req.supabase`.
- **Route Structure:** `/api/resume` and `/api/interview` (protected by `requireAuth`, including AI flow endpoints `/start`, `/round`, `/final-report` and CRUD endpoints `/`, `/:id`).
- **Controllers:** `resumeController.js` and `interviewController.js` handle HTTP request/response formatting and delegate logic to services.
- **Services:**
  - `interviewService.js`: Orchestrates AI interview sessions and handles Supabase PostgreSQL CRUD (`interviews` and `interview_rounds`).
  - `geminiService.js`: Wrapper for Axios calls to the Gemini API.
  - `promptService.js`: Contains structured system prompts for the LLM.
  - `finalReportService.js`: Generates the post-interview summary.
- **Utilities:** `pdfParser.js` extracts text from PDFs; `parseAIResponse.js` safely parses stringified JSON from the LLM.

---

## 7. AI INTERVIEW ENGINE ARCHITECTURE

The AI pipeline is structured to enforce JSON output while persisting session state:

1. **Context Retention Strategy:** Active session context (`memory` — previous questions, average scores, accumulated strengths/weaknesses) is managed in Redux during the interview and persisted to Supabase PostgreSQL (`interviews` and `interview_rounds`) via `interviewService.js`.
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
