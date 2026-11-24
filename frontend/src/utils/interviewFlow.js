export const shouldEndInterview = ({
  questionCount,
  averageTechnicalScore
}) => {

  // Safety fallback
  if (!questionCount) {
    return false;
  }

  // Always ask at least 7 questions
  if (questionCount < 7) {
    return false;
  }

  // Strong candidate
  // Continue deeper interview
  if (
    averageTechnicalScore >= 7 &&
    questionCount < 13
  ) {
    return false;
  }

  // Average candidate
  // Standard interview length
  if (
    averageTechnicalScore >= 4 &&
    questionCount < 10
  ) {
    return false;
  }

  // Weak candidate
  // Shorter interview
  if (
    averageTechnicalScore < 4 &&
    questionCount >= 7
  ) {
    return true;
  }

  // Fallback end
  return true;
};