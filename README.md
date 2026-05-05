Mirror Interview

AI-Powered Real-Time Mock Interview Platform

Mirror Interview is a voice-driven AI system that simulates real interview environments. It conducts dynamic interviews based on the user’s job role and resume, evaluates responses, and provides structured feedback to improve performance.

Overview
Mirror Interview is designed to solve a critical problem faced by job seekers:
Practicing interviews without real feedback or realistic simulation.

This platform uses AI to:
1. Conduct real-time voice interviews
2. Generate dynamic, context-aware questions
3. Analyze responses
4. Deliver structured feedback

# Key Features
Real-Time Voice Interview
Continuous speech recognition using browser APIs
Automatic detection of user pauses
Hands-free interview experience
AI-Driven Question Generation

# Questions generated dynamically based on:
Job role
Resume content
Previous responses
Ensures every interview session is unique
Resume-Based Personalization
Upload resume (PDF)
Extracts and analyzes:
Skills
Projects
Experience
Generates personalized interview questions
Adaptive Interview Flow
AI adjusts difficulty based on performance
Mix of:
Conceptual
Practical
Behavioral questions
Structured Evaluation System

At the end of the interview, users receive:

Overall score
Category-wise breakdown:
Communication
Technical Accuracy
Confidence
Problem Solving
Strengths and weaknesses
Suggested improvements
Session Replay
View past interview sessions
Review questions, answers, and feedback
Track improvement over time

# Tech Stack
1. Frontend
React.js
Redux Toolkit
Tailwind CSS
Framer Motion
2. Backend
Node.js
Express.js
Database
MongoDB
3. AI Integration
Google Gemini API
4. Voice Processing
Web Speech API (SpeechRecognition + SpeechSynthesis)

# System Architecture
User selects job role and uploads resume
Resume is parsed and summarized
AI generates first question
System asks question via speech
User responds via microphone
Speech is transcribed in real-time
AI processes response and generates next question
Loop continues until interview ends
Final evaluation is generated
Interview Flow
Continuous listening
Silence detection triggers answer submission
Dynamic question generation
Feedback generated at the end

Project Structure (Planned)
mirror-interview/
│
├── client/          # React Frontend
│   ├── components/
│   ├── pages/
│   ├── redux/
│   └── utils/
│
├── server/          # Express Backend
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   ├── models/
│   └── utils/
│
└── README.md

# Core Concepts Implemented
1. Real-time speech processing
2. Stateful AI conversation handling
3. Resume-based context injection
4. Adaptive questioning logic
5. Structured evaluation system

# Challenges
1. Handling continuous speech recognition reliably
2. Managing AI context within token limits
3. Ensuring non-repetitive and relevant questions
4. Synchronizing voice input with AI responses

# Future Improvements
1. Voice tone and emotion analysis
2. Company-specific interview simulation
3. Multi-language support
4. Real-time feedback mode
5. User authentication & dashboards

Installation
# Clone the repository
git clone https://github.com/your-username/mirror-interview.git

# Install dependencies
cd client && npm install
cd ../server && npm install

Running the Project
# Start backend
cd server
npm run dev

# Start frontend
cd client
npm start

Target Users
Freshers preparing for technical interviews
Developers improving communication skills
Job seekers lacking real interview practice

License
This project is open-source and available under the MIT License.

Author
Shikhar Kant Tiwari

Email: shikharkant25@gmail.com
Phone: 8009026010

Final Note
Mirror Interview is not just a project — it is a step toward making interview preparation more accessible, realistic, and effective using AI.