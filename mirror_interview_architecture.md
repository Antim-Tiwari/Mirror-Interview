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

*Note: This analysis only includes features explicitly found in the codebase.*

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

*(Note: User Authentication, Session History, and Database storage are documented as "Future Improvements" in the README and are **not** present in the current codebase).*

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

```mermaid
graph TD
    A[App Router] --> B[Home Page]
    A --> C[Interview Page]
    A --> D[Report Page]
    
    C --> E[SpeechRecognition API]
    C --> F[Redux Store: interviewSlice]
    C --> G[silenceDetection Utils]
    
    F --> B
    F --> D
```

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

```mermaid
graph TD
    A[Express Server] --> B[Router Layer]
    B --> C[Interview Controller]
    B --> D[Resume Controller]
    
    C --> E[Prompt Service]
    C --> F[Gemini Service]
    C --> G[Parse Utils]
    C --> H[Final Report Service]
    
    D --> I[PDF Parser Utility]
    D --> F
```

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

```mermaid
sequenceDiagram
    participant User
    participant Browser (Speech API)
    participant Interview.jsx
    participant SilenceTimer
    
    User->>Browser (Speech API): Speaks
    Browser (Speech API)->>Interview.jsx: onresult event (interim/final)
    Interview.jsx->>SilenceTimer: resetSilenceTimer()
    Interview.jsx-->>User: Displays Live Transcript
    
    Note over User: User stops speaking
    SilenceTimer->>Interview.jsx: Timeout (4s) triggers
    Interview.jsx->>Browser (Speech API): stop()
    Interview.jsx->>Backend: submitAnswer(transcript)
```

---

## 9. DATABASE DESIGN

**Currently, there is no database implemented in the codebase.**

- **Session Storage Strategy:** The application is entirely stateless on the backend. The frontend stores all session data in a Redux store (`interviewMemory` object).
- **Data Transport:** The frontend sends the entire context payload to the backend on every request.

*(If implemented in the future, it would require Collections for `Users`, `Interviews`, and `Questions`).*

---

## 10. API DOCUMENTATION

### 1. Upload Resume
- **Endpoint:** `POST /api/resume/upload`
- **Purpose:** Parses a PDF resume and generates an AI summary.
- **Request:** `multipart/form-data` with `pdf` file.
- **Response:** `{ success: true, summary: "..." }`

### 2. Start Interview
- **Endpoint:** `POST /api/interview/start`
- **Purpose:** Generates the first interview question.
- **Request Body:** `{ "jobRole": "...", "resumeSummary": "..." }`
- **Response:** `{ success: true, question: "..." }`

### 3. Interview Round
- **Endpoint:** `POST /api/interview/round`
- **Purpose:** Evaluates an answer and generates the next question.
- **Request Body:** 
  ```json
  {
    "question": "...",
    "answer": "...",
    "jobRole": "...",
    "resumeSummary": "...",
    "memory": { "previousQuestions": [], "strengths": [], "weaknesses": [] }
  }
  ```
- **Response:** `{ success: true, data: { technicalScore, communicationScore, feedback, nextQuestion, strengths, weaknesses } }`

### 4. Final Report
- **Endpoint:** `POST /api/interview/final-report`
- **Purpose:** Generates a concluding assessment.
- **Request Body:** `{ "jobRole": "...", "memory": { ... } }`
- **Response:** `{ success: true, report: "..." }`

---

## 11. AUTHENTICATION & SECURITY

**Not implemented.** 
Currently, there is no JWT, no OAuth, and no protected routes. Anyone running the frontend can access the backend APIs. CORS is enabled broadly.

---

## 12. DATA FLOW ANALYSIS

```mermaid
flowchart TD
    A[User Voice Input] --> B[Web Speech API]
    B --> C[Redux Store Transcript]
    C --> D[Silence Timer Trigger]
    D --> E[POST /api/interview/round]
    E --> F[Prompt Builder Service]
    F --> G[Gemini LLM API]
    G --> H[JSON Parser]
    H --> I[Response Sent to Frontend]
    I --> J[Redux Updates Memory & Scores]
    J --> K[UI Displays Next Question]
```

---

## 13. DESIGN PATTERNS

- **Service Layer Pattern:** The backend decouples API routing/controllers from business logic. `geminiService` and `promptService` isolate LLM interactions.
- **Flux Architecture:** The frontend utilizes Redux Toolkit, enforcing unidirectional data flow (Action -> Dispatcher -> Store -> View).
- **Stateless API Pattern:** The backend does not maintain session state; instead, the client is responsible for holding the `memory` token and passing it back, similar to stateless JWT flows.

---

## 14. SCALABILITY ANALYSIS

**Current Scalability:**
The backend is highly scalable vertically and horizontally because it is entirely stateless. Without a database to bottleneck connections, it can easily be scaled via a Load Balancer.

**Potential Bottlenecks:**
1. **AI API Limits:** The Gemini API rate limits will be the primary bottleneck.
2. **Payload Size:** As the interview progresses, the `memory` object passed back and forth grows. This increases network payload size and consumes more LLM context window tokens, which will increase costs and latency.
3. **Frontend Memory Leak:** `window.SpeechRecognition` can sometimes crash if left continuous for extremely long periods on lower-end devices.

**Recommendations for 10,000+ Users:**
- Implement a Database (MongoDB) to persist interview sessions and avoid sending massive `memory` payloads from the client.
- Implement Queueing (e.g., Redis/Bull) for resume parsing to prevent CPU blocking on the Node thread.
- Implement API rate limiting (e.g., `express-rate-limit`) to prevent abuse of LLM endpoints.

---

## 15. SYSTEM DIAGRAMS

*Note: Component diagrams are rendered above in their respective sections.*

### Data Flow & Execution Environment Architecture
```mermaid
graph LR
    subgraph Client [Client Browser]
        UI[React UI]
        Redux[Redux Store]
        Speech[Web Speech API]
    end

    subgraph Backend [Express Server]
        Routes[API Routes]
        Controller[Controllers]
        Services[AI/Prompt Services]
    end

    subgraph External
        Gemini[Google Gemini API]
    end

    UI <--> Redux
    Speech --> Redux
    Redux -->|HTTP POST| Routes
    Routes --> Controller
    Controller --> Services
    Services -->|Axios POST| Gemini
```

---

## 16. VIVA PREPARATION

### 2-Minute Project Explanation
"Mirror Interview is a real-time, AI-driven mock interview application built on the MERN stack (currently operating stateless without the DB). It solves the problem of inaccessible interview practice by simulating a real human interviewer. The user uploads a resume, and the platform uses browser-based Web Speech API to continuously listen to their answers. We use the Google Gemini API to evaluate the audio transcripts in real-time, dynamically generating follow-up questions, and providing scores based on technical accuracy and communication."

### 5-Minute Project Explanation
*(Expand on the 2-minute pitch by detailing the architecture)*: "The frontend is built with React 19 and Redux Toolkit. We handle voice processing locally using the browser's native `SpeechRecognition` API. We built a custom silence detection algorithm that waits for 4 seconds of quiet before automatically submitting the transcript, making it completely hands-free. Because we want a highly scalable backend, the Express.js server is stateless; the frontend maintains the 'interview memory'—a record of past questions, scores, and weaknesses—and passes it to the backend on each API call. The backend constructs strict prompts and calls the Google Gemini API (gemini-3.8-flash) to generate JSON responses containing the next question and the user's score. Finally, `pdfjs-dist` is used to parse uploaded resumes so the questions are hyper-personalized."

### Functional Questions
1. **Q:** How does the app know when I stop speaking? **A:** We use a `setTimeout` inside `silenceDetection.js` that resets every time the Speech API receives interim results. If it hits 4000ms, it submits.
2. **Q:** Can I do the interview hands-free? **A:** Yes, the silence detection and auto-restart logic on the microphone enable a completely hands-free loop.
3. **Q:** Does it ask the same questions to everyone? **A:** No, the LLM prompt takes the job role, the parsed resume, and the history of previous answers to generate dynamic context-aware questions.

### Architecture Questions
1. **Q:** Why did you choose a stateless backend? **A:** It simplifies scaling. By offloading the session memory to Redux on the client side, the server doesn't need to maintain Redis or DB sessions, meaning any server instance can handle any request.
2. **Q:** How do you enforce the AI to only return JSON? **A:** Through rigorous prompt engineering in `promptService.js`, explicitly instructing it not to use markdown, followed by a `safeParseAIResponse` utility that strips stray backticks if the LLM hallucinates them.

### AI-Related Questions
1. **Q:** Which LLM are you using? **A:** Google Gemini API (`gemini-3.8-flash`) for responsive and accurate inference.
2. **Q:** How does the AI know my weaknesses? **A:** On every round, the AI outputs an array of weaknesses. These are appended to the Redux `memory` and fed back into the prompt on the *next* round to guide future questions.

### MERN Stack Questions
1. **Q:** Your README mentions MongoDB, but it's not in the code. Why? **A:** The architecture was designed to accommodate MongoDB for storing session history and users, but the current implementation relies entirely on Redux for rapid prototyping and stateless API scaling.
2. **Q:** How do you handle state in React? **A:** Redux Toolkit is used. The `interviewSlice` holds the transcript, scores, and memory array, which keeps the `Interview.jsx` component clean.

### Deployment Questions
1. **Q:** How would you deploy this? **A:** The Vite frontend can be deployed on Vercel or Netlify. The Node.js backend can be deployed on Render, Railway, or AWS EC2, passing the `GEMINI_API_KEY` via environment variables.
