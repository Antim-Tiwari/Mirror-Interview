import { configureStore } from "@reduxjs/toolkit";
import interviewReducer from '../features/resume/interviewSlice';
export const store = configureStore({
    reducer:{
        interview: interviewReducer,
    }
})