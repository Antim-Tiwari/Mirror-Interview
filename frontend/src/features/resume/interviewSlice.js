import { createSlice } from '@reduxjs/toolkit';
import { act } from 'react';

const initialState = {
    interviewId: null,
    resumeData: null,
    loading: false,
    error: null,
    jobRole: "",
    currentQuestion: "",
    transcript: "",
    isListening: false,
    isProcessing: false,
    interviewMemory: {
        previousQuestions: [],
        strengths: [],
        weaknesses: [],
        questionCount: 0,
        totalTechnicalScore: 0,
        totalCommunicationScore: 0,
        averageTechnicalScore: 0,
        averageCommunicationScore: 0,
        interviewCompleted: false
    },
    feedback: "",
    technicalScore: null,
    communicationScore: null,
    finalReport: null,
    showFinalReport: false
}

const interviewSlice = createSlice({
    name: "interview",
    initialState,
    reducers: {
        uploadStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        uploadSuccess: (state, action) => {
            state.loading = false;
            state.resumeData = action.payload;
        },
        uploadFailure: (state, action) => {
            state.loading = false;
            state.error = action.payload;
        },
        setQuestion: (state, action) => {
            state.currentQuestion = action.payload;
        },
        setInterviewId: (state, action) => {
            state.interviewId = action.payload;
        },
        uploadJobRole: (state, action) => {
            state.jobRole = action.payload;
        },
        setTranscript: (state, action) => {
            state.transcript = action.payload;
        },
        setListening: (state, action) => {
            state.isListening = action.payload;
        },
        setProcessing: (state, action) => {
            state.isProcessing = action.payload;
        },
        updateInterviewMemory: (state, action) => {
            state.interviewMemory = action.payload;
        },
        setEvaluation: (state, action) => {
            state.feedback = action.payload.feedback;
            state.technicalScore = action.payload.technicalScore;
            state.communicationScore = action.payload.communicationScore;
        },
        setFinalReport: (state, action) => {
            state.finalReport = action.payload;
        },
        setShowFinalReport: (state, action) => {
            state.showFinalReport = action.payload;
        }
    }
})


export const { uploadStart, uploadSuccess, uploadFailure, setQuestion, setInterviewId, uploadJobRole, setTranscript, setListening, setProcessing, updateInterviewMemory, setEvaluation, setFinalReport, setShowFinalReport } = interviewSlice.actions;
export default interviewSlice.reducer;